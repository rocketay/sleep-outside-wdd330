import { getLocalStorage, loadHeaderFooter } from './utils.mjs';

// load the shared header and footer partials into the page
loadHeaderFooter();

function renderCartContents() {
  // if nothing is stored yet, getLocalStorage returns null, so fall back to an empty array
  const cartItems = getLocalStorage('so-cart') || [];
  const productList = document.querySelector('.product-list');
  const cartFooter = document.querySelector('.cart-footer');

  // show a friendly message instead of an empty page when the cart has no items
  if (cartItems.length === 0) {
    productList.innerHTML = '<li class="cart-empty">Your cart is empty.</li>';
    cartFooter.hidden = true;
    return;
  }

  const htmlItems = cartItems.map((item) => cartItemTemplate(item));
  productList.innerHTML = htmlItems.join('');

  renderCartTotal(cartItems, cartFooter);
}

// add up the price of every item in the cart and show the total with the checkout button
function renderCartTotal(cartItems, cartFooter) {
  // each entry in the cart is one unit, so the total is the sum of all FinalPrice values
  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.FinalPrice),
    0,
  );

  document.querySelector('#cartTotal').textContent = total.toFixed(2);
  cartFooter.hidden = false;
}

function cartItemTemplate(item) {
  // the API can return products without colors, so use a safe fallback
  const colorName = item.Colors?.[0]?.ColorName || '';

  const newItem = `<li class="cart-card divider">
  <a href="#" class="cart-card__image">
    <img
      src="${item.Images.PrimaryMedium}"
      alt="${item.Name}"
    />
  </a>
  <a href="#">
    <h2 class="card__name">${item.Name}</h2>
  </a>
  <p class="cart-card__color">${colorName}</p>
  <p class="cart-card__quantity">qty: 1</p>
  <p class="cart-card__price">$${item.FinalPrice}</p>
</li>`;

  return newItem;
}

renderCartContents();