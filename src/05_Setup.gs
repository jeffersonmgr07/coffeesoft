const SCHEMA = Object.freeze({
  CONFIG: ['key', 'value', 'description', 'updated_at'],
  COMPANY: ['id', 'legal_name', 'trade_name', 'tax_id', 'currency', 'time_zone', 'locale', 'primary_color', 'secondary_color', 'logo_url', 'status', 'created_at', 'updated_at'],
  SCHEMA_MIGRATIONS: ['id', 'version', 'description', 'applied_at'],
  USERS: ['id', 'email', 'name', 'role_code', 'branch_scope', 'pin_salt', 'pin_hash', 'status', 'last_login_at', 'created_at', 'updated_at'],
  USER_BRANCHES: ['id', 'user_id', 'branch_id', 'status', 'created_at'],
  ROLES: ['id', 'code', 'name', 'description', 'status', 'created_at'],
  ROLE_PERMISSIONS: ['id', 'role_code', 'permission_code', 'status', 'created_at'],
  SESSIONS: ['id', 'user_id', 'token_hash', 'expires_at', 'revoked_at', 'created_at', 'last_seen_at'],
  BRANCHES: ['id', 'code', 'name', 'address', 'district', 'time_zone', 'phone', 'status', 'created_at', 'updated_at'],
  TERMINALS: ['id', 'branch_id', 'code', 'name', 'status', 'created_at'],
  CATEGORIES: ['id', 'code', 'name', 'sort_order', 'status', 'created_at'],
  PRODUCTS: ['id', 'category_id', 'sku', 'name', 'short_name', 'description', 'base_price_cents', 'image_url', 'is_prepared', 'sort_order', 'status', 'created_at', 'updated_at'],
  MODIFIER_GROUPS: ['id', 'code', 'name', 'min_select', 'max_select', 'required', 'sort_order', 'status', 'created_at'],
  MODIFIER_OPTIONS: ['id', 'group_id', 'code', 'name', 'price_delta_cents', 'sort_order', 'status', 'created_at'],
  PRODUCT_MODIFIER_GROUPS: ['id', 'product_id', 'group_id', 'sort_order', 'status', 'created_at'],
  PRODUCT_AVAILABILITY: ['id', 'branch_id', 'product_id', 'available', 'price_override_cents', 'updated_at'],
  CASH_SHIFTS: ['id', 'branch_id', 'terminal_id', 'opened_by', 'opened_at', 'opening_amount_cents', 'closed_by', 'closed_at', 'expected_amount_cents', 'counted_amount_cents', 'difference_cents', 'status', 'created_at', 'updated_at'],
  ORDERS: ['id', 'order_number', 'branch_id', 'terminal_id', 'cash_shift_id', 'channel', 'customer_name', 'status', 'subtotal_cents', 'tax_cents', 'discount_cents', 'total_cents', 'currency', 'idempotency_key', 'created_by', 'created_at', 'updated_at'],
  ORDER_ITEMS: ['id', 'order_id', 'product_id', 'product_name_snapshot', 'sku_snapshot', 'quantity', 'unit_price_cents', 'modifier_total_cents', 'line_total_cents', 'notes', 'created_at'],
  ORDER_ITEM_MODIFIERS: ['id', 'order_item_id', 'modifier_option_id', 'group_name_snapshot', 'option_name_snapshot', 'price_delta_cents', 'created_at'],
  ORDER_STATUS_HISTORY: ['id', 'order_id', 'from_status', 'to_status', 'actor_user_id', 'created_at'],
  PAYMENTS: ['id', 'order_id', 'branch_id', 'cash_shift_id', 'method', 'amount_cents', 'status', 'reference', 'created_by', 'created_at'],
  IDEMPOTENCY_KEYS: ['id', 'idempotency_key', 'action', 'user_id', 'resource_id', 'request_hash', 'status', 'created_at', 'completed_at'],
  AUDIT_LOG: ['id', 'actor_user_id', 'branch_id', 'action', 'entity', 'entity_id', 'before_json', 'after_json', 'correlation_id', 'created_at'],
  ERROR_LOG: ['id', 'code', 'message', 'stack', 'correlation_id', 'created_at']
});

function setupSystem() {
  const properties = PropertiesService.getScriptProperties();
  let databaseId = properties.getProperty(APP_CONFIG.databaseProperty);
  let database;
  if (databaseId) {
    database = SpreadsheetApp.openById(databaseId);
  } else {
    database = SpreadsheetApp.create(APP_CONFIG.demoCompanyName + ' · Base de datos DEV');
    databaseId = database.getId();
    properties.setProperty(APP_CONFIG.databaseProperty, databaseId);
  }

  Object.keys(SCHEMA).forEach(function (sheetName) {
    ensureSchemaSheet_(database, sheetName, SCHEMA[sheetName]);
  });

  const defaultSheet = database.getSheetByName('Sheet1') || database.getSheetByName('Hoja 1');
  if (defaultSheet && database.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
    database.deleteSheet(defaultSheet);
  }

  upsertConfig_('SCHEMA_VERSION', APP_CONFIG.schemaVersion, 'Versión del esquema instalada');
  upsertConfig_('APP_VERSION', APP_CONFIG.version, 'Versión de la aplicación');
  upsertConfig_('TAX_RATE_BPS', String(APP_CONFIG.taxRateBps), 'IGV configurable en puntos básicos');
  upsertConfig_('ORDER_SEQUENCE', '0', 'Último correlativo de pedido');
  ensureMigration_();

  return {
    ok: true,
    spreadsheetId: databaseId,
    spreadsheetUrl: database.getUrl(),
    sheets: Object.keys(SCHEMA),
    schemaVersion: APP_CONFIG.schemaVersion
  };
}

function ensureSchemaSheet_(database, sheetName, headers) {
  let sheet = database.getSheetByName(sheetName);
  if (!sheet) sheet = database.insertSheet(sheetName);
  const currentHeaders = sheet.getLastColumn() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : [];
  if (!currentHeaders.length || currentHeaders.every(function (cell) { return cell === ''; })) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else if (headers.join('|') !== currentHeaders.slice(0, headers.length).join('|')) {
    throw new Error('SCHEMA_HEADER_MISMATCH_' + sheetName);
  }
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headers.length)
    .setBackground('#00754A')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');
  if (!sheet.getFilter() && sheet.getMaxRows() > 1) {
    sheet.getRange(1, 1, sheet.getMaxRows(), headers.length).createFilter();
  }
}

function upsertConfig_(key, value, description) {
  const sheet = getSheet_(SHEETS.CONFIG);
  const rows = readTable_(SHEETS.CONFIG);
  const existing = rows.find(function (row) { return String(row.key) === String(key); });
  if (existing) {
    sheet.getRange(existing._rowNumber, 2, 1, 3).setValues([[value, description, nowIso_()]]);
  } else {
    appendObject_(SHEETS.CONFIG, { key: key, value: value, description: description, updated_at: nowIso_() });
  }
}

function ensureMigration_() {
  const exists = findOne_(SHEETS.SCHEMA_MIGRATIONS, function (row) {
    return String(row.version) === APP_CONFIG.schemaVersion;
  });
  if (!exists) {
    appendObject_(SHEETS.SCHEMA_MIGRATIONS, {
      id: Utilities.getUuid(),
      version: APP_CONFIG.schemaVersion,
      description: 'Esquema inicial single-company multisucursal',
      applied_at: nowIso_()
    });
  }
}

function getInstallationDiagnostics() {
  const database = getDatabase_();
  const diagnostics = Object.keys(SCHEMA).map(function (sheetName) {
    const sheet = database.getSheetByName(sheetName);
    return {
      sheet: sheetName,
      exists: Boolean(sheet),
      rows: sheet ? Math.max(0, sheet.getLastRow() - 1) : 0,
      headersOk: sheet ? sheet.getRange(1, 1, 1, SCHEMA[sheetName].length).getValues()[0].join('|') === SCHEMA[sheetName].join('|') : false
    };
  });
  return {
    appVersion: APP_CONFIG.version,
    schemaVersion: configValue_('SCHEMA_VERSION', null),
    spreadsheetUrl: database.getUrl(),
    healthy: diagnostics.every(function (item) { return item.exists && item.headersOk; }),
    sheets: diagnostics
  };
}
