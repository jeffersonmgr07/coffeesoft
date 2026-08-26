const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({
  Math,
  Number,
  String,
  Array,
  Error,
  ORDER_STATUS: {
    PAID: 'PAID',
    IN_PREPARATION: 'IN_PREPARATION',
    READY: 'READY',
    DELIVERED: 'DELIVERED'
  }
});

const source = fs.readFileSync(path.join(__dirname, '..', 'src', '03_Domain.gs'), 'utf8');
vm.runInContext(source, context);

test('calcula línea con modificadores y cantidad usando enteros', () => {
  assert.equal(context.calculateLineTotal_(1450, 2, 250), 3400);
});

test('separa impuesto incluido sin modificar el total', () => {
  const result = context.calculateOrderTotals_([1450, 890], 1800);
  assert.equal(result.totalCents, 2340);
  assert.equal(result.taxCents, 357);
  assert.equal(result.subtotalCents, 1983);
});

test('rechaza cantidades inválidas', () => {
  assert.throws(() => context.calculateLineTotal_(1000, 0, 0), /INVALID_QUANTITY/);
});

test('solo permite la secuencia normal del pedido', () => {
  assert.equal(context.nextOrderStatus_('PAID'), 'IN_PREPARATION');
  assert.equal(context.nextOrderStatus_('IN_PREPARATION'), 'READY');
  assert.equal(context.nextOrderStatus_('READY'), 'DELIVERED');
  assert.equal(context.nextOrderStatus_('DELIVERED'), null);
});

