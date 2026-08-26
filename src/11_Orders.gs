function createOrder_(context, payload) {
  const branchId = String(payload.branchId || '');
  const terminalId = String(payload.terminalId || '');
  const idempotencyKey = String(payload.idempotencyKey || '').trim();
  assertRequired_(branchId, 'sucursal');
  assertRequired_(terminalId, 'terminal');
  assertRequired_(idempotencyKey, 'idempotencyKey');
  validateTerminal_(branchId, terminalId);
  if (!Array.isArray(payload.items) || !payload.items.length) {
    throw appError_('EMPTY_ORDER', 'Agrega al menos un producto al pedido.');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  let orderId = '';
  let idempotencyId = '';
  try {
    const previous = findOne_(SHEETS.IDEMPOTENCY_KEYS, function (row) {
      return String(row.idempotency_key) === idempotencyKey && String(row.action) === 'order.create';
    });
    if (previous && previous.resource_id) {
      const previousOrder = findById_(SHEETS.ORDERS, previous.resource_id);
      if (previousOrder) return sanitizeOrder_(previousOrder, true);
    }

    const shift = findOne_(SHEETS.CASH_SHIFTS, function (row) {
      return String(row.branch_id) === branchId && String(row.terminal_id) === terminalId && String(row.status) === 'OPEN';
    });
    if (!shift) throw appError_('CASH_SHIFT_REQUIRED', 'Abre la caja antes de cobrar.');

    const catalog = getCatalog_(context, branchId);
    const productsById = {};
    const optionsById = {};
    catalog.products.forEach(function (product) {
      productsById[String(product.id)] = product;
      product.modifierGroups.forEach(function (group) {
        group.options.forEach(function (option) {
          optionsById[String(option.id)] = { option: option, group: group };
        });
      });
    });

    const computedItems = payload.items.map(function (requestItem) {
      const product = productsById[String(requestItem.productId)];
      if (!product) throw appError_('PRODUCT_UNAVAILABLE', 'Uno de los productos ya no está disponible.');
      const quantity = assertPositiveInteger_(requestItem.quantity, 'La cantidad', false);
      const selectedIds = Array.isArray(requestItem.modifierOptionIds) ? requestItem.modifierOptionIds.map(String) : [];
      validateModifierSelection_(product, selectedIds);
      const selected = selectedIds.map(function (optionId) {
        const entry = optionsById[optionId];
        if (!entry || !product.modifierGroups.some(function (group) { return String(group.id) === String(entry.group.id); })) {
          throw appError_('INVALID_MODIFIER', 'Una personalización no es válida para el producto.');
        }
        return entry;
      });
      const modifierTotalCents = selected.reduce(function (sum, entry) { return sum + Number(entry.option.priceDeltaCents); }, 0);
      return {
        product: product,
        quantity: quantity,
        selected: selected,
        modifierTotalCents: modifierTotalCents,
        lineTotalCents: calculateLineTotal_(product.priceCents, quantity, modifierTotalCents),
        notes: String(requestItem.notes || '').trim().slice(0, 200)
      };
    });

    const totals = calculateOrderTotals_(computedItems.map(function (item) { return item.lineTotalCents; }), Number(configValue_('TAX_RATE_BPS', APP_CONFIG.taxRateBps)));
    const paymentMethod = ['CASH', 'CARD', 'YAPE', 'PLIN'].indexOf(String(payload.paymentMethod)) >= 0 ? String(payload.paymentMethod) : 'CASH';
    const now = nowIso_();
    orderId = Utilities.getUuid();
    idempotencyId = Utilities.getUuid();
    appendObject_(SHEETS.IDEMPOTENCY_KEYS, {
      id: idempotencyId, idempotency_key: idempotencyKey, action: 'order.create', user_id: context.user.id,
      resource_id: orderId, request_hash: hashSecret_(JSON.stringify(payload.items), 'REQUEST'), status: 'PROCESSING', created_at: now, completed_at: ''
    });

    const order = {
      id: orderId,
      order_number: nextOrderNumber_(),
      branch_id: branchId,
      terminal_id: terminalId,
      cash_shift_id: shift.id,
      channel: ['IN_STORE', 'TAKEAWAY', 'PICKUP'].indexOf(String(payload.channel)) >= 0 ? String(payload.channel) : 'IN_STORE',
      customer_name: String(payload.customerName || '').trim().slice(0, 80),
      status: ORDER_STATUS.PAID,
      subtotal_cents: totals.subtotalCents,
      tax_cents: totals.taxCents,
      discount_cents: totals.discountCents,
      total_cents: totals.totalCents,
      currency: String(configValue_('CURRENCY', APP_CONFIG.currency)),
      idempotency_key: idempotencyKey,
      created_by: context.user.id,
      created_at: now,
      updated_at: now
    };
    appendObject_(SHEETS.ORDERS, order);
    const orderItemRows = [];
    const modifierRows = [];
    computedItems.forEach(function (item) {
      const orderItemId = Utilities.getUuid();
      orderItemRows.push({
        id: orderItemId, order_id: orderId, product_id: item.product.id,
        product_name_snapshot: item.product.name, sku_snapshot: item.product.sku,
        quantity: item.quantity, unit_price_cents: item.product.priceCents,
        modifier_total_cents: item.modifierTotalCents, line_total_cents: item.lineTotalCents,
        notes: item.notes, created_at: now
      });
      item.selected.forEach(function (entry) {
        modifierRows.push({
          id: Utilities.getUuid(), order_item_id: orderItemId, modifier_option_id: entry.option.id,
          group_name_snapshot: entry.group.name, option_name_snapshot: entry.option.name,
          price_delta_cents: entry.option.priceDeltaCents, created_at: now
        });
      });
    });
    appendObjects_(SHEETS.ORDER_ITEMS, orderItemRows);
    appendObjects_(SHEETS.ORDER_ITEM_MODIFIERS, modifierRows);
    appendObject_(SHEETS.PAYMENTS, {
      id: Utilities.getUuid(), order_id: orderId, branch_id: branchId, cash_shift_id: shift.id,
      method: paymentMethod, amount_cents: totals.totalCents, status: 'APPROVED', reference: String(payload.paymentReference || '').slice(0, 80),
      created_by: context.user.id, created_at: now
    });
    appendObject_(SHEETS.ORDER_STATUS_HISTORY, {
      id: Utilities.getUuid(), order_id: orderId, from_status: '', to_status: ORDER_STATUS.PAID, actor_user_id: context.user.id, created_at: now
    });
    updateObjectById_(SHEETS.IDEMPOTENCY_KEYS, idempotencyId, { status: 'COMPLETED', completed_at: nowIso_() });
    audit_(context.user.id, branchId, 'order.create', 'ORDER', orderId, null, { orderNumber: order.order_number, totalCents: totals.totalCents });
    return sanitizeOrder_(order, false);
  } catch (error) {
    if (idempotencyId) updateObjectById_(SHEETS.IDEMPOTENCY_KEYS, idempotencyId, { status: 'FAILED', completed_at: nowIso_() });
    if (orderId) {
      const order = findById_(SHEETS.ORDERS, orderId);
      if (order) updateObjectById_(SHEETS.ORDERS, orderId, { status: ORDER_STATUS.FAILED, updated_at: nowIso_() });
    }
    throw error;
  } finally {
    lock.releaseLock();
  }
}

function validateModifierSelection_(product, selectedIds) {
  product.modifierGroups.forEach(function (group) {
    const optionIds = group.options.map(function (option) { return String(option.id); });
    const count = selectedIds.filter(function (id) { return optionIds.indexOf(String(id)) >= 0; }).length;
    if (count < group.minSelect || count > group.maxSelect) {
      throw appError_('MODIFIER_SELECTION_INVALID', 'Revisa la selección de ' + group.name + '.');
    }
  });
}

function nextOrderNumber_() {
  const current = Number(configValue_('ORDER_SEQUENCE', 0));
  const next = current + 1;
  upsertConfig_('ORDER_SEQUENCE', String(next), 'Último correlativo de pedido');
  return 'CM-' + Utilities.formatString('%06d', next);
}

function sanitizeOrder_(order, duplicate) {
  return {
    id: order.id,
    orderNumber: order.order_number,
    branchId: order.branch_id,
    status: order.status,
    subtotalCents: Number(order.subtotal_cents),
    taxCents: Number(order.tax_cents),
    totalCents: Number(order.total_cents),
    currency: order.currency,
    duplicate: Boolean(duplicate),
    createdAt: order.created_at
  };
}

function getKds_(context, branchId) {
  const orders = readTable_(SHEETS.ORDERS).filter(function (order) {
    return String(order.branch_id) === String(branchId) &&
      [ORDER_STATUS.PAID, ORDER_STATUS.IN_PREPARATION, ORDER_STATUS.READY].indexOf(String(order.status)) >= 0;
  }).sort(function (a, b) { return new Date(a.created_at) - new Date(b.created_at); });
  const items = readTable_(SHEETS.ORDER_ITEMS);
  const modifiers = readTable_(SHEETS.ORDER_ITEM_MODIFIERS);
  return orders.map(function (order) {
    return {
      id: order.id,
      orderNumber: order.order_number,
      customerName: order.customer_name,
      channel: order.channel,
      status: order.status,
      createdAt: order.created_at,
      items: items.filter(function (item) { return String(item.order_id) === String(order.id); }).map(function (item) {
        return {
          quantity: Number(item.quantity),
          name: item.product_name_snapshot,
          notes: item.notes,
          modifiers: modifiers.filter(function (modifier) { return String(modifier.order_item_id) === String(item.id); }).map(function (modifier) { return modifier.option_name_snapshot; })
        };
      })
    };
  });
}

function updateOrderStatus_(context, payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const order = findById_(SHEETS.ORDERS, payload.orderId);
    if (!order || String(order.branch_id) !== String(payload.branchId)) {
      throw appError_('ORDER_NOT_FOUND', 'No se encontró el pedido.');
    }
    const next = nextOrderStatus_(String(order.status));
    if (!next) throw appError_('INVALID_ORDER_TRANSITION', 'El pedido no puede avanzar desde su estado actual.');
    const now = nowIso_();
    updateObjectById_(SHEETS.ORDERS, order.id, { status: next, updated_at: now });
    appendObject_(SHEETS.ORDER_STATUS_HISTORY, { id: Utilities.getUuid(), order_id: order.id, from_status: order.status, to_status: next, actor_user_id: context.user.id, created_at: now });
    audit_(context.user.id, order.branch_id, 'order.status.update', 'ORDER', order.id, { status: order.status }, { status: next });
    return { id: order.id, orderNumber: order.order_number, status: next };
  } finally {
    lock.releaseLock();
  }
}
