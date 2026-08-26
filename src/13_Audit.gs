function audit_(actorUserId, branchId, action, entity, entityId, beforeValue, afterValue) {
  appendObject_(SHEETS.AUDIT_LOG, {
    id: Utilities.getUuid(),
    actor_user_id: actorUserId || 'SYSTEM',
    branch_id: branchId || '',
    action: action,
    entity: entity,
    entity_id: entityId,
    before_json: beforeValue === null || beforeValue === undefined ? '' : JSON.stringify(beforeValue),
    after_json: afterValue === null || afterValue === undefined ? '' : JSON.stringify(afterValue),
    correlation_id: '',
    created_at: nowIso_()
  });
}

function logError_(error, correlationId) {
  try {
    appendObject_(SHEETS.ERROR_LOG, {
      id: Utilities.getUuid(),
      code: error.code || 'UNEXPECTED_ERROR',
      message: String(error.message || error),
      stack: String(error.stack || '').slice(0, 5000),
      correlation_id: correlationId,
      created_at: nowIso_()
    });
  } catch (loggingError) {
    console.error('No se pudo registrar el error', loggingError, error);
  }
}

