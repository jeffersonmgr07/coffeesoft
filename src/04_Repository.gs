function getDatabase_() {
  const databaseId = PropertiesService.getScriptProperties().getProperty(APP_CONFIG.databaseProperty);
  if (!databaseId) {
    throw appError_('SYSTEM_NOT_INSTALLED', 'Primero ejecuta setupSystem() desde Apps Script.');
  }
  return SpreadsheetApp.openById(databaseId);
}

function getSheet_(sheetName) {
  const sheet = getDatabase_().getSheetByName(sheetName);
  if (!sheet) {
    throw appError_('MISSING_SHEET', 'Falta la hoja requerida: ' + sheetName + '.');
  }
  return sheet;
}

function readTable_(sheetName) {
  const sheet = getSheet_(sheetName);
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  const headers = values[0].map(String);
  return values.slice(1).filter(function (row) {
    return row.some(function (cell) { return cell !== ''; });
  }).map(function (row, index) {
    const item = { _rowNumber: index + 2 };
    headers.forEach(function (header, columnIndex) {
      item[header] = normalizeCellValue_(row[columnIndex]);
    });
    return item;
  });
}

function normalizeCellValue_(value) {
  return value instanceof Date ? value.toISOString() : value;
}

function appendObject_(sheetName, object) {
  appendObjects_(sheetName, [object]);
  return object;
}

function appendObjects_(sheetName, objects) {
  if (!objects || !objects.length) return;
  const sheet = getSheet_(sheetName);
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
  const rows = objects.map(function (object) {
    return headers.map(function (header) {
      const value = object[header];
      return value === undefined || value === null ? '' : value;
    });
  });
  sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, headers.length).setValues(rows);
}

function updateObjectById_(sheetName, id, changes) {
  const sheet = getSheet_(sheetName);
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
  const idColumn = headers.indexOf('id');
  if (idColumn === -1) throw appError_('SCHEMA_ERROR', 'La hoja ' + sheetName + ' no contiene columna id.');
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) throw appError_('NOT_FOUND', 'No se encontró el registro solicitado.');
  const ids = sheet.getRange(2, idColumn + 1, lastRow - 1, 1).getValues();
  const offset = ids.findIndex(function (row) { return String(row[0]) === String(id); });
  if (offset === -1) throw appError_('NOT_FOUND', 'No se encontró el registro solicitado.');
  const rowNumber = offset + 2;
  const row = sheet.getRange(rowNumber, 1, 1, headers.length).getValues()[0];
  Object.keys(changes).forEach(function (key) {
    const column = headers.indexOf(key);
    if (column >= 0) row[column] = changes[key];
  });
  sheet.getRange(rowNumber, 1, 1, headers.length).setValues([row]);
}

function findById_(sheetName, id) {
  return readTable_(sheetName).find(function (row) { return String(row.id) === String(id); }) || null;
}

function findOne_(sheetName, predicate) {
  return readTable_(sheetName).find(predicate) || null;
}

function deleteAllDataRows_(sheetName) {
  const sheet = getSheet_(sheetName);
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).clearContent();
  }
}

function configValue_(key, fallback) {
  const row = findOne_(SHEETS.CONFIG, function (item) { return String(item.key) === String(key); });
  return row ? row.value : fallback;
}

