import { loadHeaderFooter } from './utils.mjs';
import CheckoutProcess from './CheckoutProcess.mjs';

// load the shared header and footer partials into the page
loadHeaderFooter();

// the cart lives in localStorage under "so-cart", and the totals are shown in .order-summary
const myCheckout = new CheckoutProcess('so-cart', '.order-summary');
myCheckout.init();

// calculate tax, shipping and order total once the user finishes the zip code
document
  .querySelector('#zip')
  .addEventListener('blur', myCheckout.calculateOrderTotal.bind(myCheckout));

// listening for "submit" lets the browser run the HTML validation (required) first
document.forms['checkout'].addEventListener('submit', (e) => {
  // the order is sent with fetch, so stop the normal form submission
  e.preventDefault();
  myCheckout.checkout(e.target);
});