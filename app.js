// =============================
// app.js - TripNest Functionality
// =============================

// Initialize cart from localStorage
let cart = JSON.parse(localStorage.getItem('tripCart')) || [];
updateCartCount();

// -----------------------------
// Add to Cart Buttons
// -----------------------------
document.querySelectorAll('.add-to-cart').forEach(button => {
  button.addEventListener('click', (e) => {
    const card = e.target.closest('.trip-card');
    const id = card.dataset.id;
    const name = card.dataset.name;
    const price = parseFloat(card.dataset.price);
    const qtyInput = card.querySelector('.quantity-input');
    let quantity = parseInt(qtyInput.value);

    // Validate quantity
    if (quantity <= 0 || isNaN(quantity)) {
      alert('Please enter a valid number of travelers (greater than 0).');
      return;
    }

    // Check if item already in cart
    let existing = cart.find(item => item.id === id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ id, name, price, quantity });
    }

    // Save to localStorage
    localStorage.setItem('tripCart', JSON.stringify(cart));
    updateCartCount();
    alert(`${name} added to cart!`);
  });
});

// -----------------------------
// Update Cart Count in Header
// -----------------------------
function updateCartCount() {
  const countSpan = document.getElementById('cart-count');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (countSpan) countSpan.textContent = totalItems;
}

// -----------------------------
// Display Cart Items
// -----------------------------
function displayCart() {
  const container = document.getElementById('cart-items');
  const grandTotalEl = document.getElementById('grand-total');
  if (!container) return;

  container.innerHTML = '';
  let grandTotal = 0;

  cart.forEach((item, index) => {
    const total = item.price * item.quantity;
    grandTotal += total;

    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <h3>${item.name}</h3>
      <p>Price per traveler: $${item.price.toFixed(2)}</p>
      <label>Quantity: 
        <input type="number" class="cart-quantity" data-index="${index}" value="${item.quantity}" min="1">
      </label>
      <p>Total: $${total.toFixed(2)}</p>
      <button class="remove-item" data-index="${index}">Remove</button>
    `;
    container.appendChild(div);
  });

  grandTotalEl.textContent = grandTotal.toFixed(2);

  // Add event listeners for quantity change
  document.querySelectorAll('.cart-quantity').forEach(input => {
    input.addEventListener('change', (e) => {
      const idx = e.target.dataset.index;
      let val = parseInt(e.target.value);
      if (val <= 0 || isNaN(val)) val = 1;
      cart[idx].quantity = val;
      localStorage.setItem('tripCart', JSON.stringify(cart));
      displayCart();
      updateCartCount();
    });
  });

  // Remove buttons
  document.querySelectorAll('.remove-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = e.target.dataset.index;
      cart.splice(idx, 1);
      localStorage.setItem('tripCart', JSON.stringify(cart));
      displayCart();
      updateCartCount();
    });
  });
}

// -----------------------------
// Proceed to Payment Button
// -----------------------------
const paymentBtn = document.getElementById('proceed-payment');
if (paymentBtn) {
  paymentBtn.addEventListener('click', () => {
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    window.location.href = 'payment.html';
  });
}

// -----------------------------
// Payment Form Validation
// -----------------------------
const paymentForm = document.getElementById('payment-form');
if (paymentForm) {
  paymentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('card-name').value.trim();
    const number = document.getElementById('card-number').value.trim();
    const expiry = document.getElementById('expiry-date').value.trim();
    const cvv = document.getElementById('cvv').value.trim();
    const errorDiv = document.getElementById('payment-error');

    // Basic validation
    if (!name || !number || !expiry || !cvv) {
      errorDiv.textContent = 'Please fill in all fields.';
      return;
    }
    if (!/^\d{16}$/.test(number)) {
      errorDiv.textContent = 'Card number must be 16 digits.';
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      errorDiv.textContent = 'Expiry must be in MM/YY format.';
      return;
    }
    if (!/^\d{3}$/.test(cvv)) {
      errorDiv.textContent = 'CVV must be 3 digits.';
      return;
    }

    // If valid, go to confirmation
    window.location.href = 'confirmation.html';
  });
}

// -----------------------------
// Display Booking Summary on Confirmation Page
// -----------------------------
function displayConfirmation() {
  const tbody = document.querySelector('#summary-table tbody');
  if (!tbody) return;

  let totalTravelers = 0;
  let finalTotal = 0;
  tbody.innerHTML = '';

  cart.forEach(item => {
    const row = document.createElement('tr');
    const total = item.price * item.quantity;
    totalTravelers += item.quantity;
    finalTotal += total;

    row.innerHTML = `
      <td>${item.name}</td>
      <td>$${item.price.toFixed(2)}</td>
      <td>${item.quantity}</td>
      <td>$${total.toFixed(2)}</td>
    `;
    tbody.appendChild(row);
  });

  // Add final total row
  const row = document.createElement('tr');
  row.className = 'total-row';
  row.innerHTML = `
    <td colspan="2">Total Travelers: ${totalTravelers}</td>
    <td colspan="2">Final Total: $${finalTotal.toFixed(2)}</td>
  `;
  tbody.appendChild(row);

  // Clear cart after confirmation
  localStorage.removeItem('tripCart');
  cart = [];
  updateCartCount();
}

// -----------------------------
// Initialize pages
// -----------------------------
document.addEventListener('DOMContentLoaded', () => {
  displayCart();
  displayConfirmation();
});