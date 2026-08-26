function apiExecute_(handler) {
  const correlationId = Utilities.getUuid();
  try {
    return {
      ok: true,
      data: handler(),
      error: null,
      meta: apiMeta_(correlationId)
    };
  } catch (error) {
    logError_(error, correlationId);
    return {
      ok: false,
      data: null,
      error: {
        code: error.code || 'UNEXPECTED_ERROR',
        message: error.publicMessage || 'No pudimos completar la operación.',
        details: error.details || null
      },
      meta: apiMeta_(correlationId)
    };
  }
}

function apiMeta_(correlationId) {
  return {
    correlationId: correlationId,
    timestamp: nowIso_(),
    version: APP_CONFIG.version
  };
}

function appError_(code, publicMessage, details) {
  const error = new Error(publicMessage);
  error.code = code;
  error.publicMessage = publicMessage;
  error.details = details || null;
  return error;
}

function nowIso_() {
  return new Date().toISOString();
}

function normalizeEmail_(email) {
  return String(email || '').trim().toLowerCase();
}

function assertRequired_(value, field) {
  if (value === undefined || value === null || String(value).trim() === '') {
    throw appError_('VALIDATION_ERROR', 'Completa el campo ' + field + '.');
  }
}

function assertPositiveInteger_(value, field, allowZero) {
  const number = Number(value);
  const minimum = allowZero ? 0 : 1;
  if (!Number.isInteger(number) || number < minimum) {
    throw appError_('VALIDATION_ERROR', field + ' debe ser un entero válido.');
  }
  return number;
}

function safeJsonParse_(value, fallback) {
  if (value === '' || value === null || value === undefined) return fallback;
  try {
    return JSON.parse(String(value));
  } catch (error) {
    return fallback;
  }
}

