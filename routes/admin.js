const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Product = require('../models/Product');

// Set up multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // e.g., 1731359000000.jpg
  }
});

const upload = multer({ storage });

// Admin dashboard
router.get('/', async (req, res) => {
  const products = await Product.find();
  res.render('admin', { products });
});

// Add product form
router.get('/add', (req, res) => {
  res.render('addProduct');
});

// Add product (POST)
router.post('/add', upload.single('image'), async (req, res) => {
  const { name, price, description } = req.body;
  const image = req.file ? '/uploads/' + req.file.filename : '';

  await Product.create({ name, price, description, image });
  res.redirect('/admin');
});

// Delete product
router.get('/delete/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.redirect('/admin');
});

module.exports = router;
