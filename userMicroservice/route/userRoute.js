const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const Customer = require('../models/Customer');
const Restaurant = require('../models/Restaurant');
const router   = express.Router();

router.post('/customer/login', async (req, res) => {
    const { username, password } = req.body;
      const user = await Customer.findOne({ username });
      if (!user) return res.status(401).json({ msg: 'Wrong creds' });
      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(401).json({ msg: 'Wrong creds' });
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
      res.json({ token });
});

router.post('/restaurant/login', async (req, res) => {
    const { username, password } = req.body;
        const user = await Restaurant.findOne({ username });
        if (!user) return res.status(401).json({ msg: 'Wrong creds' });
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ msg: 'Wrong creds' });
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token });
});

router.post('/customer/register', async (req, res) => {
    const { name, phone, email, username, password } = req.body;
      const hashed = await bcrypt.hash(password, 10);
      try {
        const newCust = new Customer({ name, phone, email, username, password: hashed });
        await newCust.save();
        res.json({ msg: 'Customer registered!' });
      } catch (err) {
        res.status(500).json({ msg: 'Error registering customer', error: err.message });
      }
});

router.post('/restaurant/register', async (req, res) => {
  const { name, phone, email, username, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    try {
      const newRest = new Restaurant({ name, phone, email, username, password: hashed });
      await newRest.save();
      res.json({ msg: 'Restaurant registered!' });
    } catch (err) {
      res.status(500).json({ msg: 'Error registering restaurant', error: err.message });
    }
});

module.exports = router;