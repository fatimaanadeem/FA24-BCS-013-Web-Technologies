let cart = JSON.parse(localStorage.getItem('cart')) || [];
let products = [];

const formatPrice = (price) => `Rs. ${price.toLocaleString()}`;

// Calls the REST API and throws an Error (with .status) if the request fails
const api = async (url, body) => {
  const headers = {};
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const response = await fetch(`/api${url}`, {
    method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw Object.assign(new Error(data.error), { status: response.status });
  return data;
};

const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('userName');
};

// Adds Login / Logout next to the cart button on every page
const showAccount = () => {
   if (document.querySelector('#auth-form')) return; 
  const button = document.querySelector('.navbar a[href="cart.html"]');
  const box = document.createElement('span');
  box.className = 'ms-auto ms-lg-3 me-2';
  if (localStorage.getItem('token')) {
    box.textContent = `Hi, ${localStorage.getItem('userName')} `;
    const out = document.createElement('button');
    out.className = 'btn btn-link text-dark';
    out.textContent = 'Log out';
    out.onclick = () => { logout(); location.reload(); };
    box.append(out);
  } else {
    box.innerHTML = '<a class="btn btn-link text-dark" href="login.html">Log in</a>';
  }
  button.before(box);
};

const updateCartCount = () => {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector('#cart-count').textContent = count;
};

const saveCart = () => {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
};

const addToCart = (id, quantity) => {
  const item = cart.find((item) => item.id === id);
  if (item) {
    item.quantity = Math.min(item.quantity + quantity, 10);
  } else {
    const product = products.find((p) => p.id === id);
    cart.push({ ...product, quantity });
  }
  saveCart();
};

const loadProducts = async () => {
  const grid = document.querySelector('#product-grid');
  const detail = document.querySelector('#product-detail');
  if (!grid && !detail) return;
  try {
    if (grid) {
      products = await api('/products');
      showProducts(grid);
    } else {
      const id = new URLSearchParams(location.search).get('id') || 1;
      products = [await api(`/products/${encodeURIComponent(id)}`)];
      showProduct(detail);
    }
  } catch (error) {
    (grid || detail).innerHTML = [400, 404].includes(error.status)
      ? '<p>Product not found.</p>'
      : '<p class="text-danger">Could not load products. Check that the server is running.</p>';
  }
};

const showProducts = (grid) => {
  grid.innerHTML = products.map((p) => `
    <div class="col-6 col-md-4 col-lg-3 mb-4">
      <div class="card">
        <a href="product.html?id=${p.id}">
          <img src="${p.image}" class="card-img-top" alt="${p.name}">
        </a>
        <div class="card-body">
          <h5><a href="product.html?id=${p.id}" class="product-name">${p.name}</a></h5>
          <p>${formatPrice(p.price)}</p>
          <button type="button" class="btn btn-dark add-btn" data-id="${p.id}">Add to Cart</button>
        </div>
      </div>
    </div>`).join('');
};

const showProduct = (detail) => {
  const p = products[0];
  detail.innerHTML = `
    <div class="row align-items-center">
      <div class="col-12 col-md-6 mb-4">
        <img src="${p.image}" class="img-fluid" alt="${p.name}">
      </div>
      <div class="col-12 col-md-6">
        <h1>${p.name}</h1>
        <h4>${formatPrice(p.price)}</h4>
        <p>${p.description}</p>
        <label for="quantity">Quantity:</label>
        <input type="number" id="quantity" value="1" min="1" max="10" class="form-control mb-3 quantity">
        <button type="button" class="btn btn-dark add-btn" data-id="${p.id}">Add to Cart</button>
      </div>
    </div>`;
};

document.addEventListener('click', (event) => {
  if (!event.target.classList.contains('add-btn')) return;
  const input = document.querySelector('#quantity');
  const quantity = input ? Math.floor(Number(input.value)) : 1;
  if (quantity < 1 || quantity > 10) {
    alert('Please enter a quantity from 1 to 10.');
    return;
  }
  addToCart(Number(event.target.dataset.id), quantity);
  event.target.textContent = 'Added!';
  setTimeout(() => (event.target.textContent = 'Add to Cart'), 1000);
});

const cartItems = document.querySelector('#cart-items');

const showCart = () => {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.querySelector('#cart-total').textContent = formatPrice(total);

  if (cart.length === 0) {
    cartItems.innerHTML = '<p>Your cart is empty. <a href="index.html">Continue shopping</a></p>';
    return;
  }
  cartItems.innerHTML = cart.map((item) => `
    <div class="d-flex flex-wrap align-items-center gap-3 border-bottom py-3">
      <img src="${item.image}" class="cart-image" alt="${item.name}">
      <div class="flex-grow-1">
        <h5>${item.name}</h5>
        <span>${formatPrice(item.price)}</span>
      </div>
      <input type="number" class="form-control quantity" value="${item.quantity}"
             min="1" max="10" data-id="${item.id}" aria-label="Quantity of ${item.name}">
      <strong>${formatPrice(item.price * item.quantity)}</strong>
      <button type="button" class="btn btn-outline-danger remove-btn" data-id="${item.id}">Remove</button>
    </div>`).join('');
};

const rules = {
  name: { regex: /^[A-Za-z ]{3,}$/, message: 'Enter at least 3 letters (letters and spaces only).' },
  email: { regex: /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/, message: 'Enter a valid email, e.g. ali@example.com' },
  phone: { regex: /^(\+92|0)3\d{9}$/, message: 'Enter a valid number, e.g. 03001234567 or +923001234567' },
  address: { regex: /^.{10,}$/s, message: 'Enter your full address (at least 10 characters).' }
};

const validateField = (id) => {
  const input = document.querySelector(`#${id}`);
  const valid = rules[id].regex.test(input.value.trim());
  document.querySelector(`#${id}-error`).textContent = valid ? '' : rules[id].message;
  input.classList.toggle('is-invalid', !valid);
  return valid;
};

if (cartItems) {
  showCart();

  cartItems.addEventListener('change', (event) => {
    const id = Number(event.target.dataset.id);
    const quantity = Math.min(Math.max(Math.floor(Number(event.target.value)) || 1, 1), 10);
    cart = cart.map((item) => (item.id === id ? { ...item, quantity } : item));
    saveCart();
    showCart();
  });

  cartItems.addEventListener('click', (event) => {
    if (!event.target.classList.contains('remove-btn')) return;
    cart = cart.filter((item) => item.id !== Number(event.target.dataset.id));
    saveCart();
    showCart();
  });

  const form = document.querySelector('#checkout-form');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const message = document.querySelector('#order-message');
    message.textContent = '';

    const results = Object.keys(rules).map(validateField);
    if (results.includes(false)) return;

    if (cart.length === 0) {
      message.textContent = 'Your cart is empty. Add a product before ordering.';
      return;
    }
    if (!localStorage.getItem('token')) {
      location.href = 'login.html?next=cart';
      return;
    }
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      const shipping = Object.fromEntries(
        Object.keys(rules).map((key) => [key, document.querySelector(`#${key}`).value.trim()]));
      const items = cart.map(({ id, quantity }) => ({ id, quantity }));
      const order = await api('/orders', { items, shipping });
      cart = [];
      saveCart();
      showCart();
      form.reset();
      message.textContent = `Order placed successfully. Order ID: ${order.orderId}`;
    } catch (error) {
      if (error.status === 401) {
        logout();
        location.href = 'login.html?next=cart';
        return;
      }
      message.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
}

// Login and register pages share this handler
const authForm = document.querySelector('#auth-form');
if (authForm) {
  const next = new URLSearchParams(location.search).get('next') === 'cart';
  if (next) document.querySelector('#switch-link').href += '?next=cart';
  authForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(authForm));
    try {
      const data = await api(`/auth/${authForm.dataset.mode}`, body);
      localStorage.setItem('token', data.token);
      localStorage.setItem('userName', data.user.name);
      location.href = next ? 'cart.html' : 'index.html';
    } catch (error) {
      document.querySelector('#auth-message').textContent = error.message;
    }
  });
}

const toggle = document.querySelector('#toggle-password');
if (toggle) {
  toggle.addEventListener('click', () => {
    const input = document.querySelector('#password');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    toggle.innerHTML = `<i class="bi bi-eye${show ? '-slash' : ''}"></i>`;
    toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
}

showAccount();
updateCartCount();
loadProducts();

window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  cart = JSON.parse(localStorage.getItem('cart')) || [];
  updateCartCount();
  if (cartItems) showCart();
});
