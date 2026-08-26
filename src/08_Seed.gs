function seedDemoData() {
  setupSystem();
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    if (findOne_(SHEETS.COMPANY, function (row) { return String(row.id) === 'company_coffee_moments'; })) {
      return { seeded: false, message: 'Los datos demo ya estaban instalados.' };
    }

    const now = nowIso_();
    seedCompanyAndBranches_(now);
    seedRoles_(now);
    seedUsers_(now);
    seedCatalog_(now);
    audit_('SYSTEM', '', 'system.seed', 'SYSTEM', 'demo', null, { version: APP_CONFIG.version });
    return { seeded: true, message: 'Datos demo creados correctamente.' };
  } finally {
    lock.releaseLock();
  }
}

function seedCompanyAndBranches_(now) {
  appendObject_(SHEETS.COMPANY, {
    id: 'company_coffee_moments',
    legal_name: 'Coffee Moments S.A.C.',
    trade_name: 'Coffee Moments',
    tax_id: '20123456789',
    currency: 'PEN',
    time_zone: APP_CONFIG.timeZone,
    locale: APP_CONFIG.locale,
    primary_color: '#00754A',
    secondary_color: '#CBA258',
    logo_url: '',
    status: 'ACTIVE',
    created_at: now,
    updated_at: now
  });
  appendObjects_(SHEETS.BRANCHES, [
    { id: 'branch_miraflores', code: 'MIR', name: 'Coffee Moments Miraflores', address: 'Av. Demo 450', district: 'Miraflores', time_zone: APP_CONFIG.timeZone, phone: '01 555 0101', status: 'ACTIVE', created_at: now, updated_at: now },
    { id: 'branch_surco', code: 'SUR', name: 'Coffee Moments Surco', address: 'Av. Demo 880', district: 'Santiago de Surco', time_zone: APP_CONFIG.timeZone, phone: '01 555 0102', status: 'ACTIVE', created_at: now, updated_at: now }
  ]);
  appendObjects_(SHEETS.TERMINALS, [
    { id: 'terminal_mir_01', branch_id: 'branch_miraflores', code: 'MIR-POS-01', name: 'Caja principal Miraflores', status: 'ACTIVE', created_at: now },
    { id: 'terminal_sur_01', branch_id: 'branch_surco', code: 'SUR-POS-01', name: 'Caja principal Surco', status: 'ACTIVE', created_at: now }
  ]);
}

function seedRoles_(now) {
  const roles = [
    ['SUPER_ADMIN', 'Superadministrador', 'Control total de la instalación'],
    ['ADMIN_GENERAL', 'Administrador general', 'Administración de todas las sucursales'],
    ['ADMIN_BRANCH', 'Administrador de sucursal', 'Administración de sucursales asignadas'],
    ['SUPERVISOR', 'Supervisor', 'Supervisión operativa y cajas'],
    ['CASHIER', 'Cajero / vendedor', 'POS y caja'],
    ['BARISTA', 'Barista', 'Cola de preparación']
  ];
  appendObjects_(SHEETS.ROLES, roles.map(function (role) {
    return { id: 'role_' + role[0].toLowerCase(), code: role[0], name: role[1], description: role[2], status: 'ACTIVE', created_at: now };
  }));
  const permissionsByRole = {
    SUPER_ADMIN: ['*'],
    ADMIN_GENERAL: [PERMISSIONS.DASHBOARD_VIEW, PERMISSIONS.BRANCHES_VIEW, PERMISSIONS.POS_USE, PERMISSIONS.CASH_OPEN, PERMISSIONS.CASH_CLOSE, PERMISSIONS.KDS_VIEW, PERMISSIONS.KDS_UPDATE, PERMISSIONS.USERS_MANAGE, PERMISSIONS.SETTINGS_MANAGE],
    ADMIN_BRANCH: [PERMISSIONS.DASHBOARD_VIEW, PERMISSIONS.BRANCHES_VIEW, PERMISSIONS.POS_USE, PERMISSIONS.CASH_OPEN, PERMISSIONS.CASH_CLOSE, PERMISSIONS.KDS_VIEW, PERMISSIONS.KDS_UPDATE],
    SUPERVISOR: [PERMISSIONS.DASHBOARD_VIEW, PERMISSIONS.POS_USE, PERMISSIONS.CASH_OPEN, PERMISSIONS.CASH_CLOSE, PERMISSIONS.KDS_VIEW, PERMISSIONS.KDS_UPDATE],
    CASHIER: [PERMISSIONS.DASHBOARD_VIEW, PERMISSIONS.POS_USE, PERMISSIONS.CASH_OPEN, PERMISSIONS.CASH_CLOSE],
    BARISTA: [PERMISSIONS.KDS_VIEW, PERMISSIONS.KDS_UPDATE]
  };
  const rows = [];
  Object.keys(permissionsByRole).forEach(function (roleCode) {
    permissionsByRole[roleCode].forEach(function (permissionCode) {
      rows.push({ id: Utilities.getUuid(), role_code: roleCode, permission_code: permissionCode, status: 'ACTIVE', created_at: now });
    });
  });
  appendObjects_(SHEETS.ROLE_PERMISSIONS, rows);
}

function seedUsers_(now) {
  const users = [
    ['user_superadmin', 'superadmin@coffeemoments.demo', 'Camila Torres', 'SUPER_ADMIN', 'ALL_BRANCHES', '1234'],
    ['user_ops', 'operaciones@coffeemoments.demo', 'Diego Vargas', 'ADMIN_GENERAL', 'ALL_BRANCHES', '2345'],
    ['user_admin_surco', 'admin.surco@coffeemoments.demo', 'Lucía Medina', 'ADMIN_BRANCH', 'SELECTED_BRANCHES', '3456'],
    ['user_supervisor', 'supervisor@coffeemoments.demo', 'Mateo Rojas', 'SUPERVISOR', 'SELECTED_BRANCHES', '4567'],
    ['user_cashier_mir', 'cajero.miraflores@coffeemoments.demo', 'Valeria Cruz', 'CASHIER', 'SELECTED_BRANCHES', '5678'],
    ['user_cashier_sur', 'cajero.surco@coffeemoments.demo', 'Andrés Salas', 'CASHIER', 'SELECTED_BRANCHES', '6789'],
    ['user_barista_mir', 'barista.miraflores@coffeemoments.demo', 'Nadia Flores', 'BARISTA', 'SELECTED_BRANCHES', '7890']
  ];
  appendObjects_(SHEETS.USERS, users.map(function (user) {
    const salt = Utilities.getUuid();
    return {
      id: user[0], email: user[1], name: user[2], role_code: user[3], branch_scope: user[4],
      pin_salt: salt, pin_hash: hashSecret_(user[5], salt), status: 'ACTIVE', last_login_at: '', created_at: now, updated_at: now
    };
  }));
  const assignments = [
    ['user_admin_surco', 'branch_surco'],
    ['user_supervisor', 'branch_miraflores'],
    ['user_supervisor', 'branch_surco'],
    ['user_cashier_mir', 'branch_miraflores'],
    ['user_cashier_sur', 'branch_surco'],
    ['user_barista_mir', 'branch_miraflores']
  ];
  appendObjects_(SHEETS.USER_BRANCHES, assignments.map(function (item) {
    return { id: Utilities.getUuid(), user_id: item[0], branch_id: item[1], status: 'ACTIVE', created_at: now };
  }));
}

function seedCatalog_(now) {
  appendObjects_(SHEETS.CATEGORIES, [
    { id: 'cat_espresso', code: 'ESPRESSO', name: 'Café espresso', sort_order: 10, status: 'ACTIVE', created_at: now },
    { id: 'cat_cold', code: 'COLD', name: 'Bebidas frías', sort_order: 20, status: 'ACTIVE', created_at: now },
    { id: 'cat_bakery', code: 'BAKERY', name: 'Bakery', sort_order: 30, status: 'ACTIVE', created_at: now }
  ]);
  appendObjects_(SHEETS.PRODUCTS, [
    { id: 'prod_americano', category_id: 'cat_espresso', sku: 'CAF-AME', name: 'Americano de la casa', short_name: 'Americano', description: 'Espresso y agua caliente.', base_price_cents: 950, image_url: '', is_prepared: true, sort_order: 10, status: 'ACTIVE', created_at: now, updated_at: now },
    { id: 'prod_latte', category_id: 'cat_espresso', sku: 'CAF-LAT', name: 'Latte aterciopelado', short_name: 'Latte', description: 'Espresso con leche vaporizada.', base_price_cents: 1450, image_url: '', is_prepared: true, sort_order: 20, status: 'ACTIVE', created_at: now, updated_at: now },
    { id: 'prod_mocha', category_id: 'cat_espresso', sku: 'CAF-MOC', name: 'Mocha cacao', short_name: 'Mocha', description: 'Espresso, cacao y leche.', base_price_cents: 1650, image_url: '', is_prepared: true, sort_order: 30, status: 'ACTIVE', created_at: now, updated_at: now },
    { id: 'prod_coldbrew', category_id: 'cat_cold', sku: 'FRI-CBR', name: 'Cold brew cítrico', short_name: 'Cold brew', description: 'Extracción en frío con notas cítricas.', base_price_cents: 1550, image_url: '', is_prepared: true, sort_order: 10, status: 'ACTIVE', created_at: now, updated_at: now },
    { id: 'prod_frappe', category_id: 'cat_cold', sku: 'FRI-CAR', name: 'Frappé caramelo', short_name: 'Frappé', description: 'Bebida cremosa de caramelo.', base_price_cents: 1850, image_url: '', is_prepared: true, sort_order: 20, status: 'ACTIVE', created_at: now, updated_at: now },
    { id: 'prod_croissant', category_id: 'cat_bakery', sku: 'BAK-CRO', name: 'Croissant de mantequilla', short_name: 'Croissant', description: 'Horneado del día.', base_price_cents: 890, image_url: '', is_prepared: false, sort_order: 10, status: 'ACTIVE', created_at: now, updated_at: now }
  ]);
  appendObjects_(SHEETS.MODIFIER_GROUPS, [
    { id: 'group_size', code: 'SIZE', name: 'Tamaño', min_select: 1, max_select: 1, required: true, sort_order: 10, status: 'ACTIVE', created_at: now },
    { id: 'group_milk', code: 'MILK', name: 'Tipo de leche', min_select: 0, max_select: 1, required: false, sort_order: 20, status: 'ACTIVE', created_at: now },
    { id: 'group_extra', code: 'EXTRA', name: 'Extras', min_select: 0, max_select: 3, required: false, sort_order: 30, status: 'ACTIVE', created_at: now }
  ]);
  appendObjects_(SHEETS.MODIFIER_OPTIONS, [
    { id: 'opt_size_s', group_id: 'group_size', code: 'S', name: 'Pequeño', price_delta_cents: 0, sort_order: 10, status: 'ACTIVE', created_at: now },
    { id: 'opt_size_m', group_id: 'group_size', code: 'M', name: 'Mediano', price_delta_cents: 250, sort_order: 20, status: 'ACTIVE', created_at: now },
    { id: 'opt_size_l', group_id: 'group_size', code: 'L', name: 'Grande', price_delta_cents: 450, sort_order: 30, status: 'ACTIVE', created_at: now },
    { id: 'opt_milk_whole', group_id: 'group_milk', code: 'WHOLE', name: 'Leche entera', price_delta_cents: 0, sort_order: 10, status: 'ACTIVE', created_at: now },
    { id: 'opt_milk_oat', group_id: 'group_milk', code: 'OAT', name: 'Leche de avena', price_delta_cents: 250, sort_order: 20, status: 'ACTIVE', created_at: now },
    { id: 'opt_extra_shot', group_id: 'group_extra', code: 'SHOT', name: 'Shot adicional', price_delta_cents: 300, sort_order: 10, status: 'ACTIVE', created_at: now },
    { id: 'opt_extra_syrup', group_id: 'group_extra', code: 'SYRUP', name: 'Jarabe de vainilla', price_delta_cents: 180, sort_order: 20, status: 'ACTIVE', created_at: now }
  ]);
  const preparedProducts = ['prod_americano', 'prod_latte', 'prod_mocha', 'prod_coldbrew', 'prod_frappe'];
  const links = [];
  preparedProducts.forEach(function (productId) {
    ['group_size', 'group_milk', 'group_extra'].forEach(function (groupId, index) {
      links.push({ id: Utilities.getUuid(), product_id: productId, group_id: groupId, sort_order: (index + 1) * 10, status: 'ACTIVE', created_at: now });
    });
  });
  appendObjects_(SHEETS.PRODUCT_MODIFIER_GROUPS, links);
  const availability = [];
  ['branch_miraflores', 'branch_surco'].forEach(function (branchId) {
    readTable_(SHEETS.PRODUCTS).forEach(function (product) {
      availability.push({ id: Utilities.getUuid(), branch_id: branchId, product_id: product.id, available: true, price_override_cents: '', updated_at: now });
    });
  });
  appendObjects_(SHEETS.PRODUCT_AVAILABILITY, availability);
}
