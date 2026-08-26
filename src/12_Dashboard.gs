function getDashboard_(context, branchId) {
  const allowedIds = context.branches.map(function (branch) { return String(branch.id); });
  const targetIds = branchId === 'ALL' ? allowedIds : [String(branchId)];
  const orders = readTable_(SHEETS.ORDERS).filter(function (order) {
    return targetIds.indexOf(String(order.branch_id)) >= 0 && String(order.status) !== ORDER_STATUS.FAILED;
  });
  const todayKey = Utilities.formatDate(new Date(), APP_CONFIG.timeZone, 'yyyy-MM-dd');
  const todayOrders = orders.filter(function (order) {
    return Utilities.formatDate(new Date(order.created_at), APP_CONFIG.timeZone, 'yyyy-MM-dd') === todayKey;
  });
  const paidStatuses = [ORDER_STATUS.PAID, ORDER_STATUS.IN_PREPARATION, ORDER_STATUS.READY, ORDER_STATUS.DELIVERED];
  const completed = todayOrders.filter(function (order) { return paidStatuses.indexOf(String(order.status)) >= 0; });
  const salesCents = completed.reduce(function (sum, order) { return sum + Number(order.total_cents); }, 0);
  const activeQueue = todayOrders.filter(function (order) {
    return [ORDER_STATUS.PAID, ORDER_STATUS.IN_PREPARATION, ORDER_STATUS.READY].indexOf(String(order.status)) >= 0;
  }).length;
  const openShifts = readTable_(SHEETS.CASH_SHIFTS).filter(function (shift) {
    return targetIds.indexOf(String(shift.branch_id)) >= 0 && String(shift.status) === 'OPEN';
  }).length;
  return {
    scope: branchId,
    kpis: {
      salesCents: salesCents,
      transactions: completed.length,
      averageTicketCents: completed.length ? Math.round(salesCents / completed.length) : 0,
      activeQueue: activeQueue,
      openShifts: openShifts
    },
    recentOrders: orders.sort(function (a, b) { return new Date(b.created_at) - new Date(a.created_at); }).slice(0, 8).map(function (order) {
      return { id: order.id, orderNumber: order.order_number, branchId: order.branch_id, customerName: order.customer_name, status: order.status, totalCents: Number(order.total_cents), createdAt: order.created_at };
    })
  };
}

