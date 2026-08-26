function login_(payload) {
  const email = normalizeEmail_(payload.email);
  const pin = String(payload.pin || '').trim();
  assertRequired_(email, 'correo');
  if (!/^\d{4,8}$/.test(pin)) {
    throw appError_('INVALID_CREDENTIALS', 'El correo o PIN no es correcto.');
  }
  const user = findOne_(SHEETS.USERS, function (row) {
    return normalizeEmail_(row.email) === email && String(row.status) === 'ACTIVE';
  });
  if (!user || hashSecret_(pin, user.pin_salt) !== String(user.pin_hash)) {
    throw appError_('INVALID_CREDENTIALS', 'El correo o PIN no es correcto.');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const rawToken = Utilities.getUuid() + Utilities.getUuid();
    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + APP_CONFIG.sessionHours * 60 * 60 * 1000);
    appendObject_(SHEETS.SESSIONS, {
      id: Utilities.getUuid(),
      user_id: user.id,
      token_hash: hashSecret_(rawToken, 'SESSION'),
      expires_at: expiresAt.toISOString(),
      revoked_at: '',
      created_at: createdAt.toISOString(),
      last_seen_at: createdAt.toISOString()
    });
    updateObjectById_(SHEETS.USERS, user.id, { last_login_at: nowIso_(), updated_at: nowIso_() });
    audit_(user.id, '', 'auth.login', 'USER', user.id, null, { email: user.email });
    return { token: rawToken, expiresAt: expiresAt.toISOString() };
  } finally {
    lock.releaseLock();
  }
}

function logout_(rawToken) {
  const session = findSession_(rawToken);
  if (session) {
    updateObjectById_(SHEETS.SESSIONS, session.id, { revoked_at: nowIso_(), last_seen_at: nowIso_() });
    audit_(session.user_id, '', 'auth.logout', 'SESSION', session.id, null, null);
  }
  return { loggedOut: true };
}

function requireSession_(rawToken) {
  const session = findSession_(rawToken);
  if (!session || session.revoked_at || new Date(session.expires_at).getTime() <= Date.now()) {
    throw appError_('SESSION_EXPIRED', 'Tu sesión venció. Vuelve a ingresar.');
  }
  const user = findById_(SHEETS.USERS, session.user_id);
  if (!user || String(user.status) !== 'ACTIVE') {
    throw appError_('USER_DISABLED', 'Tu usuario no está disponible.');
  }
  const role = findOne_(SHEETS.ROLES, function (row) {
    return String(row.code) === String(user.role_code) && String(row.status) === 'ACTIVE';
  });
  if (!role) throw appError_('ROLE_NOT_FOUND', 'El usuario no tiene un rol válido.');
  const permissions = readTable_(SHEETS.ROLE_PERMISSIONS).filter(function (row) {
    return String(row.role_code) === String(user.role_code) && String(row.status) === 'ACTIVE';
  }).map(function (row) { return String(row.permission_code); });
  const branches = allowedBranchesForUser_(user);
  updateObjectById_(SHEETS.SESSIONS, session.id, { last_seen_at: nowIso_() });
  return {
    sessionId: session.id,
    user: sanitizeUser_(user),
    permissions: permissions,
    branches: branches,
    allBranches: String(user.branch_scope) === 'ALL_BRANCHES'
  };
}

function findSession_(rawToken) {
  if (!rawToken) return null;
  const tokenHash = hashSecret_(String(rawToken), 'SESSION');
  return findOne_(SHEETS.SESSIONS, function (row) { return String(row.token_hash) === tokenHash; });
}

function hashSecret_(secret, salt) {
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(salt) + ':' + String(secret),
    Utilities.Charset.UTF_8
  );
  return digest.map(function (byte) {
    const normalized = byte < 0 ? byte + 256 : byte;
    return ('0' + normalized.toString(16)).slice(-2);
  }).join('');
}

function sanitizeUser_(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    roleCode: user.role_code,
    branchScope: user.branch_scope
  };
}
