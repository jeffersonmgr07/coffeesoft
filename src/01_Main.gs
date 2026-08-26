function doGet() {
  const template = HtmlService.createTemplateFromFile('Index');
  template.appName = APP_CONFIG.productName;
  template.appVersion = APP_CONFIG.version;
  return template.evaluate()
    .setTitle(APP_CONFIG.productName + ' · Coffee Moments')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function apiLogin(payload) {
  return apiExecute_(function () {
    return login_(payload || {});
  });
}

function apiLogout(token) {
  return apiExecute_(function () {
    return logout_(token);
  });
}

function apiBootstrap(token) {
  return apiExecute_(function () {
    const context = requireSession_(token);
    return getBootstrap_(context);
  });
}

function apiGetDashboard(token, branchId) {
  return apiExecute_(function () {
    const context = requirePermission_(token, PERMISSIONS.DASHBOARD_VIEW, branchId || 'ALL');
    return getDashboard_(context, branchId || 'ALL');
  });
}

function apiGetCatalog(token, branchId) {
  return apiExecute_(function () {
    const context = requirePermission_(token, PERMISSIONS.POS_USE, branchId);
    return getCatalog_(context, branchId);
  });
}

function apiGetCashStatus(token, branchId, terminalId) {
  return apiExecute_(function () {
    const context = requirePermission_(token, PERMISSIONS.POS_USE, branchId);
    return getCashStatus_(context, branchId, terminalId);
  });
}

function apiOpenCashShift(token, payload) {
  return apiExecute_(function () {
    const context = requirePermission_(token, PERMISSIONS.CASH_OPEN, payload && payload.branchId);
    return openCashShift_(context, payload || {});
  });
}

function apiCloseCashShift(token, payload) {
  return apiExecute_(function () {
    const context = requirePermission_(token, PERMISSIONS.CASH_CLOSE, payload && payload.branchId);
    return closeCashShift_(context, payload || {});
  });
}

function apiCreateOrder(token, payload) {
  return apiExecute_(function () {
    const context = requirePermission_(token, PERMISSIONS.POS_USE, payload && payload.branchId);
    return createOrder_(context, payload || {});
  });
}

function apiGetKds(token, branchId) {
  return apiExecute_(function () {
    const context = requirePermission_(token, PERMISSIONS.KDS_VIEW, branchId);
    return getKds_(context, branchId);
  });
}

function apiUpdateOrderStatus(token, payload) {
  return apiExecute_(function () {
    const context = requirePermission_(token, PERMISSIONS.KDS_UPDATE, payload && payload.branchId);
    return updateOrderStatus_(context, payload || {});
  });
}

