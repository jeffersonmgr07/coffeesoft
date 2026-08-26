function calculateLineTotal_(unitPriceCents, quantity, modifierPriceCents) {
  const unit = assertMoneyInteger_(unitPriceCents, 'unitPriceCents');
  const modifiers = assertMoneyInteger_(modifierPriceCents || 0, 'modifierPriceCents');
  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
    throw new Error('INVALID_QUANTITY');
  }
  return (unit + modifiers) * qty;
}

function calculateOrderTotals_(lineTotals, taxRateBps) {
  if (!Array.isArray(lineTotals) || !lineTotals.length) {
    throw new Error('EMPTY_ORDER');
  }
  const totalCents = lineTotals.reduce(function (sum, value) {
    return sum + assertMoneyInteger_(value, 'lineTotal');
  }, 0);
  const rate = Number(taxRateBps);
  if (!Number.isInteger(rate) || rate < 0 || rate > 10000) {
    throw new Error('INVALID_TAX_RATE');
  }
  const taxCents = rate === 0 ? 0 : Math.round(totalCents * rate / (10000 + rate));
  return {
    subtotalCents: totalCents - taxCents,
    taxCents: taxCents,
    discountCents: 0,
    totalCents: totalCents
  };
}

function assertMoneyInteger_(value, field) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0) {
    throw new Error('INVALID_MONEY_' + String(field || 'VALUE').toUpperCase());
  }
  return number;
}

function nextOrderStatus_(currentStatus) {
  const transitions = {};
  transitions[ORDER_STATUS.PAID] = ORDER_STATUS.IN_PREPARATION;
  transitions[ORDER_STATUS.IN_PREPARATION] = ORDER_STATUS.READY;
  transitions[ORDER_STATUS.READY] = ORDER_STATUS.DELIVERED;
  return transitions[currentStatus] || null;
}

