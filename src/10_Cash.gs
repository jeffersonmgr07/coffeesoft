function getCashStatus_(context, branchId, terminalId) {
  assertRequired_(branchId, 'sucursal');
  assertRequired_(terminalId, 'terminal');
  validateTerminal_(branchId, terminalId);
  const openShift = findOne_(SHEETS.CASH_SHIFTS, function (row) {
    return String(row.branch_id) === String(branchId) &&
      String(row.terminal_id) === String(terminalId) && String(row.status) === 'OPEN';
  });
  return { open: Boolean(openShift), shift: openShift ? sanitizeCashShift_(openShift) : null };
}

function openCashShift_(context, payload) {
  const branchId = String(payload.branchId || '');
  const terminalId = String(payload.terminalId || '');
  const openingAmountCents = assertPositiveInteger_(payload.openingAmountCents, 'El fondo inicial', true);
  validateTerminal_(branchId, terminalId);
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const existing = findOne_(SHEETS.CASH_SHIFTS, function (row) {
      return String(row.terminal_id) === terminalId && String(row.status) === 'OPEN';
    });
    if (existing) throw appError_('CASH_SHIFT_ALREADY_OPEN', 'Esta terminal ya tiene una caja abierta.');
    const now = nowIso_();
    const shift = {
      id: Utilities.getUuid(), branch_id: branchId, terminal_id: terminalId,
      opened_by: context.user.id, opened_at: now, opening_amount_cents: openingAmountCents,
      closed_by: '', closed_at: '', expected_amount_cents: '', counted_amount_cents: '', difference_cents: '',
      status: 'OPEN', created_at: now, updated_at: now
    };
    appendObject_(SHEETS.CASH_SHIFTS, shift);
    audit_(context.user.id, branchId, 'cash.open', 'CASH_SHIFT', shift.id, null, { terminalId: terminalId, openingAmountCents: openingAmountCents });
    return sanitizeCashShift_(shift);
  } finally {
    lock.releaseLock();
  }
}

function closeCashShift_(context, payload) {
  const branchId = String(payload.branchId || '');
  const terminalId = String(payload.terminalId || '');
  const countedAmountCents = assertPositiveInteger_(payload.countedAmountCents, 'El monto contado', true);
  validateTerminal_(branchId, terminalId);
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const shift = findOne_(SHEETS.CASH_SHIFTS, function (row) {
      return String(row.branch_id) === branchId && String(row.terminal_id) === terminalId && String(row.status) === 'OPEN';
    });
    if (!shift) throw appError_('CASH_SHIFT_NOT_OPEN', 'No existe una caja abierta en esta terminal.');
    const cashSales = readTable_(SHEETS.PAYMENTS).filter(function (payment) {
      return String(payment.cash_shift_id) === String(shift.id) && String(payment.method) === 'CASH' && String(payment.status) === 'APPROVED';
    }).reduce(function (sum, payment) { return sum + Number(payment.amount_cents); }, 0);
    const expected = Number(shift.opening_amount_cents) + cashSales;
    const difference = countedAmountCents - expected;
    const now = nowIso_();
    updateObjectById_(SHEETS.CASH_SHIFTS, shift.id, {
      closed_by: context.user.id,
      closed_at: now,
      expected_amount_cents: expected,
      counted_amount_cents: countedAmountCents,
      difference_cents: difference,
      status: 'CLOSED',
      updated_at: now
    });
    audit_(context.user.id, branchId, 'cash.close', 'CASH_SHIFT', shift.id, { status: 'OPEN' }, { status: 'CLOSED', expectedAmountCents: expected, countedAmountCents: countedAmountCents, differenceCents: difference });
    return { id: shift.id, status: 'CLOSED', expectedAmountCents: expected, countedAmountCents: countedAmountCents, differenceCents: difference };
  } finally {
    lock.releaseLock();
  }
}

function validateTerminal_(branchId, terminalId) {
  assertRequired_(branchId, 'sucursal');
  assertRequired_(terminalId, 'terminal');
  const terminal = findById_(SHEETS.TERMINALS, terminalId);
  if (!terminal || String(terminal.branch_id) !== String(branchId) || String(terminal.status) !== 'ACTIVE') {
    throw appError_('INVALID_TERMINAL', 'La terminal no pertenece a la sucursal seleccionada.');
  }
  return terminal;
}

function sanitizeCashShift_(shift) {
  return {
    id: shift.id,
    branchId: shift.branch_id,
    terminalId: shift.terminal_id,
    openedBy: shift.opened_by,
    openedAt: shift.opened_at,
    openingAmountCents: Number(shift.opening_amount_cents),
    status: shift.status
  };
}

