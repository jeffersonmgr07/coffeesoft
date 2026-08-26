function getBootstrap_(context) {
  const company = readTable_(SHEETS.COMPANY).find(function (row) { return String(row.status) === 'ACTIVE'; });
  const terminals = readTable_(SHEETS.TERMINALS).filter(function (terminal) {
    return String(terminal.status) === 'ACTIVE' && context.branches.some(function (branch) { return String(branch.id) === String(terminal.branch_id); });
  }).map(function (terminal) {
    return { id: terminal.id, branchId: terminal.branch_id, code: terminal.code, name: terminal.name };
  });
  return {
    app: { name: APP_CONFIG.productName, version: APP_CONFIG.version },
    company: company ? {
      id: company.id,
      legalName: company.legal_name,
      tradeName: company.trade_name,
      currency: company.currency,
      locale: company.locale,
      primaryColor: company.primary_color,
      secondaryColor: company.secondary_color
    } : null,
    user: context.user,
    permissions: context.permissions,
    branches: context.branches,
    allBranches: context.allBranches,
    terminals: terminals
  };
}

function getCatalog_(context, branchId) {
  const categories = readTable_(SHEETS.CATEGORIES).filter(activeRow_).sort(sortOrder_);
  const products = readTable_(SHEETS.PRODUCTS).filter(activeRow_).sort(sortOrder_);
  const availability = readTable_(SHEETS.PRODUCT_AVAILABILITY).filter(function (row) {
    return String(row.branch_id) === String(branchId) && String(row.available).toLowerCase() !== 'false';
  });
  const availableByProduct = {};
  availability.forEach(function (row) { availableByProduct[String(row.product_id)] = row; });
  const groups = readTable_(SHEETS.MODIFIER_GROUPS).filter(activeRow_).sort(sortOrder_);
  const options = readTable_(SHEETS.MODIFIER_OPTIONS).filter(activeRow_).sort(sortOrder_);
  const links = readTable_(SHEETS.PRODUCT_MODIFIER_GROUPS).filter(activeRow_);

  return {
    categories: categories.map(function (row) { return { id: row.id, name: row.name, sortOrder: Number(row.sort_order) }; }),
    products: products.filter(function (product) { return Boolean(availableByProduct[String(product.id)]); }).map(function (product) {
      const branchAvailability = availableByProduct[String(product.id)];
      const override = branchAvailability.price_override_cents;
      const groupIds = links.filter(function (link) { return String(link.product_id) === String(product.id); }).sort(sortOrder_).map(function (link) { return String(link.group_id); });
      return {
        id: product.id,
        categoryId: product.category_id,
        sku: product.sku,
        name: product.name,
        shortName: product.short_name,
        description: product.description,
        priceCents: override === '' ? Number(product.base_price_cents) : Number(override),
        imageUrl: product.image_url,
        prepared: String(product.is_prepared).toLowerCase() === 'true',
        modifierGroups: groups.filter(function (group) { return groupIds.indexOf(String(group.id)) >= 0; }).map(function (group) {
          return {
            id: group.id,
            name: group.name,
            minSelect: Number(group.min_select),
            maxSelect: Number(group.max_select),
            required: String(group.required).toLowerCase() === 'true',
            options: options.filter(function (option) { return String(option.group_id) === String(group.id); }).map(function (option) {
              return { id: option.id, name: option.name, priceDeltaCents: Number(option.price_delta_cents) };
            })
          };
        })
      };
    })
  };
}

function activeRow_(row) {
  return String(row.status) === 'ACTIVE';
}

function sortOrder_(a, b) {
  return Number(a.sort_order || 0) - Number(b.sort_order || 0);
}

