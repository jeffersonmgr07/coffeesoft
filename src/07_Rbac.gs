function requirePermission_(token, permission, branchId) {
  const context = requireSession_(token);
  const allowed = context.permissions.indexOf('*') >= 0 || context.permissions.indexOf(permission) >= 0;
  if (!allowed) throw appError_('FORBIDDEN', 'No tienes permiso para realizar esta acción.');
  assertBranchAccess_(context, branchId);
  return context;
}

function assertBranchAccess_(context, branchId) {
  if (!branchId || branchId === 'ALL') {
    if (!context.allBranches) {
      throw appError_('BRANCH_REQUIRED', 'Selecciona una sucursal autorizada.');
    }
    return;
  }
  const allowed = context.branches.some(function (branch) { return String(branch.id) === String(branchId); });
  if (!allowed) throw appError_('BRANCH_FORBIDDEN', 'No tienes acceso a esa sucursal.');
}

function allowedBranchesForUser_(user) {
  const activeBranches = readTable_(SHEETS.BRANCHES).filter(function (branch) {
    return String(branch.status) === 'ACTIVE';
  });
  if (String(user.branch_scope) === 'ALL_BRANCHES') return activeBranches.map(sanitizeBranch_);
  const allowedIds = readTable_(SHEETS.USER_BRANCHES).filter(function (row) {
    return String(row.user_id) === String(user.id) && String(row.status) === 'ACTIVE';
  }).map(function (row) { return String(row.branch_id); });
  return activeBranches.filter(function (branch) {
    return allowedIds.indexOf(String(branch.id)) >= 0;
  }).map(sanitizeBranch_);
}

function sanitizeBranch_(branch) {
  return {
    id: branch.id,
    code: branch.code,
    name: branch.name,
    address: branch.address,
    district: branch.district,
    status: branch.status
  };
}

