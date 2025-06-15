const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const verifyJWT = require('../middleware/verifyJWT');
const Order = require('../models/Order');
const customer = require('../models/Customer');

const router = express.Router();

// Middleware to verify if it's a restaurant user
const isRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.userId);
    if (!restaurant) {
      return res.status(403).json({ msg: 'Access denied. Restaurant only.' });
    }
    next();
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// Add menu item
router.post('/menu', verifyJWT, isRestaurant, async (req, res) => {
  const item = new MenuItem({
    ...req.body,
    restaurant: req.userId
  });
  await item.save();
  res.json({ msg: 'Menu item added', item });
});

// Get own menu
router.get('/menu', verifyJWT, isRestaurant, async (req, res) => {
  const items = await MenuItem.find({ restaurant: req.userId });
  res.json(items);
});

// update menu item price
router.put('/menu/:id', verifyJWT, isRestaurant, async (req, res) => {
  const { id } = req.params;
  const { price, description, name } = req.body;

  if (price !== undefined && typeof price !== 'number') {
    return res.status(400).json({ msg: 'Price must be a number' });
  }

  try {
    const item = await MenuItem.findOneAndUpdate(
      { _id: id, restaurant: req.userId },
      { ...(price !== undefined && { price }), ...(description && { description }), ...(name && { name }) },
      { new: true }
    );

    if (!item) return res.status(404).json({ msg: 'Menu item not found' });

    res.json({ msg: 'Menu item updated', item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Something went wrong' });
  }
});

// See order list
router.get('/orders', verifyJWT, isRestaurant, async (req, res) => {
  try {
    const orders = await Order.find({ restaurant: req.userId })
      .populate({
        path: 'items.menuItem',
        select: 'name'
      })
      .populate({
        path: 'customer',
        select: 'name phone'
      })
      .sort({ createdAt: -1 });

    const result = orders.map(order => ({
      orderId: order._id,
      time: order.createdAt,
      customerName: order.customer?.name,
      customerPhone: order.customer?.phone,
      items: order.items.map(i => ({
        name: i.menuItem?.name,
        quantity: i.quantity
      })),
      status: order.status
    }));

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Something went wrong' });
  }
});

module.exports = router;
