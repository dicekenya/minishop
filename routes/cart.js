const express = require('express');
const router = express.Router();

// View Cart
router.get('/', (req, res) => {
  const cart = req.session.cart || [];
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  res.render('cart', { cart, total });
});

// Add to Cart
router.post('/add', (req, res) => {
  const { id, name, price } = req.body;
  if (!req.session.cart) req.session.cart = [];
  const cart = req.session.cart;
  const existingItem = cart.find(item => item.id === id);

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({ id, name, price: parseFloat(price), qty: 1 });
  }

  req.session.cart = cart;
  res.redirect('/cart');
});

// Remove item from cart
router.post('/remove', (req, res) => {
  const { id } = req.body;
  if (req.session.cart) {
    req.session.cart = req.session.cart.filter(item => item.id !== id);
  }
  res.redirect('/cart');
});

module.exports = router;
