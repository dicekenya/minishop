const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const authRoutes = require('./routes/auths'); // use only this
const indexRoutes = require('./routes/index');
const adminRoutes = require('./routes/admin');
const cartRoutes = require('./routes/cart');
const app = express();

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/minishop', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.log(err));

// Middleware
app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
  secret: 'minishopsecret',
  resave: false,
  saveUninitialized: true
}));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// Make session available in all views
app.use((req, res, next) => {
  res.locals.session = req.session;
  next();
});

// Routes
app.use('/', authRoutes);       // auths.js
app.use('/', indexRoutes);      // homepage and products
app.use('/admin', adminRoutes); // admin panel
app.use('/cart', cartRoutes);
// Start server
app.listen(3000, () => console.log('🚀 MiniShop running on http://localhost:3000'));
