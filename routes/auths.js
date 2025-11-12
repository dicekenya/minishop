const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Show register page
router.get('/register', (req, res) => res.render('register'));

// Handle register form
router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) return res.send('⚠️ User already exists. Try logging in.');

    const user = new User({ username, email, password });
    await user.save();

    req.session.user = {
      id: user._id,
      username: user.username,
      email: user.email
    };

    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.send('Something went wrong during registration.');
  }
});

// Show login page
router.get('/login', (req, res) => res.render('login'));

// Handle login form
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.send('❌ User not found');

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.send('❌ Incorrect password');

    req.session.user = {
      id: user._id,
      username: user.username,
      email: user.email
    };

    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.send('Something went wrong during login.');
  }
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.send('Error logging out');
    res.redirect('/');
  });
});

module.exports = router;
