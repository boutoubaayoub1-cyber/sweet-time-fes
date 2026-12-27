
const screens = ['landing', 'menuScreen', 'productsScreen', 'infoScreen'];

let screenHistory = ['landing'];
let current = null;
let cart = [];

const WHATSAPP_NUMBER = '212771828559';

const show = (id, remember = true) => {
  if (!document.getElementById(id)) return;

  if (remember && screenHistory[screenHistory.length - 1] !== id) {
    screenHistory.push(id);
  }

  screens.forEach(screen => {
    document.getElementById(screen).classList.toggle('active', screen === id);
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const goBack = () => {
  if (screenHistory.length > 1) screenHistory.pop();
  show(screenHistory[screenHistory.length - 1] || 'landing', false);
};

// PAGE D'ACCUEIL
document.getElementById('enterMenu').addEventListener('click', () => show('menuScreen'));

document.getElementById('homeLink').addEventListener('click', event => {
  event.preventDefault();
  screenHistory = ['landing'];
  show('landing', false);
});

document.getElementById('backHome').addEventListener('click', () => {
  screenHistory = ['landing'];
  show('landing', false);
});

document.getElementById('backHomeBottom').addEventListener('click', () => {
  screenHistory = ['landing'];
  show('landing', false);
});

document.getElementById('backCategories').addEventListener('click', goBack);
document.getElementById('backInfo').addEventListener('click', goBack);

// PANIER : création automatique
document.body.insertAdjacentHTML('beforeend', `
  <button id="cartFloating" class="cart-floating" type="button">
    🛒 Panier <span id="cartCount">0</span>
  </button>

  <div id="cartOverlay" class="cart-overlay">
    <section class="cart-panel">
      <div class="cart-header">
        <h2>Mon panier</h2>
        <button id="closeCart" class="cart-close" type="button">×</button>
      </div>

      <div id="cartItems" class="cart-items"></div>

      <div class="cart-footer">
        <div class="cart-total">
          <span>Total</span>
          <strong id="cartTotal">0 DH</strong>
        </div>
        <button id="checkoutCart" class="cart-checkout" type="button">
          Valider la commande
        </button>
      </div>
    </section>
  </div>
`);

const cartFloating = document.getElementById('cartFloating');
const cartOverlay = document.getElementById('cartOverlay');

cartFloating.addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);

cartOverlay.addEventListener('click', event => {
  if (event.target === cartOverlay) closeCart();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeCart();
    closeOrder();
  }
});

function openCart() {
  renderCart();
  cartOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

function getPrice(price) {
  const number = Number(String(price).replace(',', '.').replace(/[^\d.]/g, ''));
  return Number.isFinite(number) ? number : 0;
}

function getCartQuantity() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function addToCart(product) {
  const key = `${current.id}-${product.name}`;
  const existing = cart.find(item => item.key === key);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      key,
      name: product.name,
      price: getPrice(product.price),
      quantity: 1
    });
  }

  updateCartButton();
  renderCart();

  const button = document.getElementById('cartFloating');
  button.classList.add('cart-bump');
  setTimeout(() => button.classList.remove('cart-bump'), 300);
}

function changeQuantity(key, amount) {
  const item = cart.find(product => product.key === key);
  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(product => product.key !== key);
  }

  updateCartButton();
  renderCart();
}

function removeFromCart(key) {
  cart = cart.filter(item => item.key !== key);
  updateCartButton();
  renderCart();
}

function updateCartButton() {
  document.getElementById('cartCount').textContent = getCartQuantity();
  cartFloating.classList.toggle('has-items', cart.length > 0);
}

function renderCart() {
  const container = document.getElementById('cartItems');

  if (cart.length === 0) {
    container.innerHTML = '<p class="cart-empty">Votre panier est vide.</p>';
  } else {
    container.innerHTML = cart.map(item => `
      <article class="cart-item">
        <div class="cart-item-info">
          <strong>${item.name}</strong>
          <span>${item.price} DH / unité</span>
          <button class="cart-remove" data-remove="${item.key}" type="button">
            Supprimer
          </button>
        </div>

        <div class="cart-item-actions">
          <button data-minus="${item.key}" type="button">−</button>
          <strong>${item.quantity}</strong>
          <button data-plus="${item.key}" type="button">+</button>
        </div>

        <strong class="cart-item-total">${item.price * item.quantity} DH</strong>
      </article>
    `).join('');
  }

  container.querySelectorAll('[data-minus]').forEach(button => {
    button.addEventListener('click', () => changeQuantity(button.dataset.minus, -1));
  });

  container.querySelectorAll('[data-plus]').forEach(button => {
    button.addEventListener('click', () => changeQuantity(button.dataset.plus, 1));
  });

  container.querySelectorAll('[data-remove]').forEach(button => {
    button.addEventListener('click', () => removeFromCart(button.dataset.remove));
  });

  document.getElementById('cartTotal').textContent = getCartTotal() + ' DH';
  document.getElementById('checkoutCart').disabled = cart.length === 0;
}

// CATÉGORIES
const grid = document.getElementById('categoryGrid');
const products = document.getElementById('productGrid');

if (Array.isArray(window.SWEET_TIME_MENU)) {
  window.SWEET_TIME_MENU.forEach(cat => {
    const button = document.createElement('button');
    button.className = 'category-card';
    button.type = 'button';

    button.innerHTML = `
      <img src="${cat.image}" alt="${cat.name}" loading="lazy">
      <span>${cat.name}<small>VOIR LA CATÉGORIE ↗</small></span>
    `;

    button.addEventListener('click', () => openCategory(cat.id));
    grid.appendChild(button);
  });
} else {
  grid.innerHTML = '<p>Impossible de charger le menu. Vérifiez menu-data.js.</p>';
}

// PRODUITS
function openCategory(id) {
  current = window.SWEET_TIME_MENU.find(category => category.id === id);
  if (!current) return;

  document.getElementById('categoryTitle').textContent = current.name;
  products.innerHTML = '';

  current.products.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card';

    card.innerHTML = `
      <img src="${product.image || current.image}" alt="${product.name}" loading="lazy">
      <div class="product-info">
        <h3>${product.name}</h3>
        <div class="price-row">
          <span class="price">${product.price} DH</span>
          <button class="order-btn" type="button">Ajouter au panier</button>
        </div>
      </div>
    `;

    card.querySelector('.order-btn').addEventListener('click', () => {
      addToCart(product);
    });

    products.appendChild(card);
  });

  show('productsScreen');
}

// FORMULAIRE DE COMMANDE
const orderModal = document.getElementById('orderModal');
const orderForm = document.getElementById('orderForm');

function openOrder() {
  const summary = cart.map(item =>
    `${item.name} x${item.quantity} = ${item.price * item.quantity} DH`
  ).join('\n');

  document.getElementById('orderProduct').value = summary;
  document.getElementById('orderPrice').value = getCartTotal() + ' DH';

  closeCart();
  orderModal.classList.add('open');
  document.body.style.overflow = 'hidden';
  document.getElementById('customerName').focus();
}

function closeOrder() {
  orderModal.classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('closeOrder').addEventListener('click', closeOrder);

orderModal.addEventListener('click', event => {
  if (event.target === orderModal) closeOrder();
});

document.getElementById('checkoutCart').addEventListener('click', () => {
  if (cart.length === 0) return;
  openOrder();
});

// ENVOI WHATSAPP
orderForm.addEventListener('submit', event => {
  event.preventDefault();

  const name = document.getElementById('customerName').value.trim();
  const phone = document.getElementById('customerPhone').value.trim();
  const table = document.getElementById('tableNumber').value.trim();

  if (!name || !phone || !table || cart.length === 0) {
    alert('Veuillez remplir tous les champs et vérifier votre panier.');
    return;
  }

  const itemsMessage = cart.map(item =>
    `• ${item.name} x${item.quantity} = ${item.price * item.quantity} DH`
  ).join('\n');

  const message = `
🌸 NOUVELLE COMMANDE - SWEET TIME FÈS

👤 Nom : ${name}
📞 Téléphone : ${phone}
🪑 Table : ${table}

🛒 COMMANDE :
${itemsMessage}

💰 TOTAL : ${getCartTotal()} DH
`;

  const whatsappURL =
    'https://wa.me/' + WHATSAPP_NUMBER +
    '?text=' + encodeURIComponent(message);

  window.open(whatsappURL, '_blank');

  closeOrder();
  orderForm.reset();
  cart = [];
  updateCartButton();
  renderCart();
});

// CONTACT ET LOCALISATION
function info(type) {
  const title = document.getElementById('infoTitle');
  const content = document.getElementById('infoContent');

  if (type === 'contact') {
    title.textContent = 'Contact';

    content.innerHTML = `
      <p><strong>Téléphone</strong></p>
      <p><a href="tel:+212693544556">+212 6 93 54 45 56</a></p>
      <br>
      <p><strong>Instagram</strong></p>
      <p>
        <a href="https://www.instagram.com/sweet_time_fes/"
           target="_blank" rel="noopener">
          @sweet_time_fes ↗
        </a>
      </p>
    `;
  } else {
    title.textContent = 'Localisation';

    content.innerHTML = `
      <p><strong>Sweet Time Fès</strong></p>
      <p>
        Magasin N°6, Lot 880 Karaouyine,<br>
        Route Aïn Chkef, Al-Adarissa,<br>
        Fès 30050
      </p>
      <a class="primary-btn"
         href="https://www.google.com/maps/dir/?api=1&destination=34.00174152039435%2C-5.01533112372328"
         target="_blank" rel="noopener">
        Voir l’itinéraire ↗
      </a>
    `;
  }

  show('infoScreen');
}

document.querySelectorAll('[data-go]').forEach(button => {
  button.addEventListener('click', () => info(button.dataset.go));
});
