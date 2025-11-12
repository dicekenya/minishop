const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const axios = require('axios');

// Homepage - list all products
router.get('/', async (req, res) => {
  const products = await Product.find();
  res.render('index', { products });
});

// Single product page
router.get('/product/:id', async (req, res) => {
  const product = await Product.findById(req.params.id);
  res.render('product', { product });
});

// Add to cart
router.post('/cart/add/:id', async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!req.session.cart) req.session.cart = [];
  req.session.cart.push({
    id: product._id,
    name: product.name,
    price: product.price,
    qty: 1
  });
  res.redirect('/cart');
});

// Checkout Page
router.get('/checkout', (req, res) => {
  const cart = req.session.cart || [];
  res.render('checkout', { cart });
});

// Checkout Payment Handling (M-Pesa + Manual)
router.post('/checkout', async (req, res) => {
  const { paymentType, phone, transactionCode } = req.body;
  const cart = req.session.cart || [];
  const total = cart.reduce((sum, item) => sum + item.price, 0);

  // ✅ Option 1: Manual Payment
  if (paymentType === 'manual') {
    if (!transactionCode) {
      return res.send('❌ Please enter your M-Pesa transaction code.');
    }
    console.log(`Manual payment received: ${transactionCode}`);
    req.session.cart = []; // clear cart
    return res.send(`<h3>✅ Payment received successfully!</h3>
      <p>Transaction Code: <b>${transactionCode}</b></p>
      <p>Amount: Ksh ${total}</p>
      <a href="/">Back to Home</a>`);
  }

  // ✅ Option 2: M-Pesa STK Push
  try {
    const consumerKey = "hVtrP9ZrTF5VMABMRKAAYwIaUPqyGx3sGpRIehdI9vKx8zuv";
    const consumerSecret = "mv57tzNShfaqJRqxfxSgcjolkJNisI2wOy3wvSoL24nDJTIk5fAbbAvLw4nYTqG6";
    const shortCode = "  174379"; // sandbox paybill
    const passKey = "bfb279f9aa9bdbcf158e97dd71a467cd2e0a1234567890abcdef";

    // Step 1: Generate access token
    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");
    const tokenResponse = await axios.get(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      { headers: { Authorization: `Basic ${auth}` } }
    );
    const accessToken = tokenResponse.data.access_token;

    // Step 2: Trigger STK Push
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, 14);
    const password = Buffer.from(`${shortCode}${passKey}${timestamp}`).toString("base64");

    const stkResponse = await axios.post(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      {
        BusinessShortCode: shortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: total,
        PartyA: phone,
        PartyB: shortCode,
        PhoneNumber: phone,
        CallBackURL: "https://yourdomain.com/mpesa/callback",
        AccountReference: "MiniShop",
        TransactionDesc: "Payment for order"
      },
      {
        headers: { Authorization: `Bearer ${accessToken}` }
      }
    );

    console.log("STK Push Response:", stkResponse.data);

    req.session.cart = []; // clear cart
    res.send(`<h3>✅ M-Pesa STK Push sent!</h3>
      <p>Check your phone (${phone}) to complete payment of <b>Ksh ${total}</b>.</p>
      <a href="/">Back to Home</a>`);

  } catch (error) {
    console.error("M-Pesa Error:", error.message);
    res.send("❌ Failed to process M-Pesa payment. Check your credentials or try again.");
  }
});

module.exports = router;
