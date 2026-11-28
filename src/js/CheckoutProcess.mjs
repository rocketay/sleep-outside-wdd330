import { getLocalStorage } from './utils.mjs';
import ExternalServices from './ExternalServices.mjs';

const services = new ExternalServices();

// convert the form fields into a plain object using each input's name as the key
function formDataToJSON(formElement) {
  const formData = new FormData(formElement);
  const convertedJSON = {};

  formData.forEach((value, key) => {
    convertedJSON[key] = value;
  });

  return convertedJSON;
}

// takes the items currently stored in the cart (localStorage) and returns them in a simplified form
function packageItems(items) {
  // the cart stores one entry per unit, so group repeated products and count their quantity
  const grouped = items.reduce((acc, item) => {
    if (acc[item.Id]) {
      acc[item.Id].quantity += 1;
    } else {
      acc[item.Id] = {
        id: item.Id,
        name: item.Name,
        price: item.FinalPrice,
        quantity: 1,
      };
    }
    return acc;
  }, {});

  return Object.values(grouped);
}

export default class CheckoutProcess {
  constructor(key, outputSelector) {
    this.key = key;
    this.outputSelector = outputSelector;
    this.list = [];
    this.itemTotal = 0;
    this.shipping = 0;
    this.tax = 0;
    this.orderTotal = 0;
  }

  init() {
    // read the cart once when the page loads and show the subtotal right away
    this.list = getLocalStorage(this.key) || [];
    this.calculateItemSubTotal();
  }

  // calculate and display the total price and number of the items in the cart
  calculateItemSubTotal() {
    this.itemTotal = this.list.reduce(
      (sum, item) => sum + Number(item.FinalPrice),
      0,
    );

    const summary = document.querySelector(this.outputSelector);
    summary.querySelector('#numItems').textContent = this.list.length;
    summary.querySelector('#subtotal').textContent =
      `$${this.itemTotal.toFixed(2)}`;
  }

  // calculate tax, shipping and order total (called after the user fills in the zip code)
  calculateOrderTotal() {
    // 6% sales tax on the subtotal, rounded to cents so the total matches what is displayed
    this.tax = Math.round(this.itemTotal * 0.06 * 100) / 100;

    // $10 for the first item plus $2 for each additional item
    this.shipping = this.list.length > 0 ? 10 + (this.list.length - 1) * 2 : 0;

    this.orderTotal = this.itemTotal + this.tax + this.shipping;

    this.displayOrderTotals();
  }

  // show the calculated values in the order summary
  displayOrderTotals() {
    const summary = document.querySelector(this.outputSelector);
    summary.querySelector('#tax').textContent = `$${this.tax.toFixed(2)}`;
    summary.querySelector('#shipping').textContent =
      `$${this.shipping.toFixed(2)}`;
    summary.querySelector('#orderTotal').textContent =
      `$${this.orderTotal.toFixed(2)}`;
  }

  // build the order object from the form and send it to the server
  async checkout(form) {
    // make sure the totals are up to date even if the zip field never lost focus
    this.calculateOrderTotal();

    const order = formDataToJSON(form);

    order.orderDate = new Date().toISOString();
    order.orderTotal = this.orderTotal.toFixed(2);
    order.tax = this.tax.toFixed(2);
    order.shipping = this.shipping;
    order.items = packageItems(this.list);

    const response = await services.checkout(order);
    console.log(response);
    return response;
  }
}