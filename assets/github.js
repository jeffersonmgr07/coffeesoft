(() => {
  'use strict';

  const products = [
    { id: 'latte', category: 'Café', name: 'Latte aterciopelado', price: 14.5, initials: 'LA' },
    { id: 'americano', category: 'Café', name: 'Americano de la casa', price: 9.5, initials: 'AM' },
    { id: 'mocha', category: 'Café', name: 'Mocha cacao', price: 16.5, initials: 'MO' },
    { id: 'coldbrew', category: 'Frías', name: 'Cold brew cítrico', price: 15.5, initials: 'CB' },
    { id: 'frappe', category: 'Frías', name: 'Frappé caramelo', price: 18.5, initials: 'FR' },
    { id: 'croissant', category: 'Bakery', name: 'Croissant de mantequilla', price: 8.9, initials: 'CR' }
  ];
  const cart = [];
  let category = 'Todos';

  document.addEventListener('DOMContentLoaded', () => {
    configureAccessLinks();
    renderCategories();
    renderProducts();
    renderCart();
    document.getElementById('current-year').textContent = new Date().getFullYear();

    document.querySelector('[data-menu]').addEventListener('click', event => {
      const open = document.body.classList.toggle('menu-open');
      event.currentTarget.setAttribute('aria-expanded', String(open));
    });
    document.querySelectorAll('.desktop-nav a').forEach(link => link.addEventListener('click', () => document.body.classList.remove('menu-open')));
    document.querySelectorAll('[data-open-demo]').forEach(button => button.addEventListener('click', () => document.getElementById('operacion').scrollIntoView({ behavior: 'smooth' })));
    document.getElementById('demo-checkout').addEventListener('click', simulateCheckout);
  });

  function configureAccessLinks() {
    const url = String(window.CAFEFLOW_CONFIG?.webAppUrl || '').trim();
    ['app-access', 'app-access-bottom'].forEach(id => {
      const link = document.getElementById(id);
      if (url) {
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
      } else {
        link.addEventListener('click', event => {
          event.preventDefault();
          showToast('Configura la URL del despliegue de Apps Script en assets/config.js.');
        });
      }
    });
  }

  function renderCategories() {
    const categories = ['Todos', ...new Set(products.map(product => product.category))];
    document.getElementById('demo-categories').innerHTML = categories.map(item => `<button class="${item === category ? 'active' : ''}" data-category="${item}">${item}</button>`).join('');
    document.querySelectorAll('[data-category]').forEach(button => button.addEventListener('click', () => {
      category = button.dataset.category;
      renderCategories();
      renderProducts();
    }));
  }

  function renderProducts() {
    const visible = products.filter(product => category === 'Todos' || product.category === category);
    document.getElementById('demo-products').innerHTML = visible.map(product => `<button data-demo-product="${product.id}"><span>${product.initials}</span><small>${product.category}</small><strong>${product.name}</strong><b>${money(product.price)}</b></button>`).join('');
    document.querySelectorAll('[data-demo-product]').forEach(button => button.addEventListener('click', () => addProduct(button.dataset.demoProduct)));
  }

  function addProduct(id) {
    const product = products.find(item => item.id === id);
    const line = cart.find(item => item.id === id);
    if (line) line.quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    renderCart();
  }

  function renderCart() {
    const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    document.getElementById('demo-count').textContent = `${quantity} ${quantity === 1 ? 'producto' : 'productos'}`;
    document.getElementById('demo-total').textContent = money(total);
    document.getElementById('demo-checkout').disabled = quantity === 0;
    document.getElementById('demo-lines').innerHTML = cart.length ? cart.map(item => `<div><span>${item.quantity}× ${item.name}</span><b>${money(item.price * item.quantity)}</b></div>`).join('') : '<p>Selecciona un producto.</p>';
  }

  function simulateCheckout() {
    showToast('Demostración completada. El POS real registra caja, pago y pedido en Apps Script.');
    cart.splice(0, cart.length);
    renderCart();
  }

  function showToast(message) {
    const toast = document.getElementById('site-toast');
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('visible'), 4500);
  }

  function money(value) {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(value);
  }
})();

