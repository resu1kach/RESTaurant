const express   = require('express');
const Restaurant = require('../models/Restaurant');
const MenuItem   = require('../models/MenuItem');
const Customer    = require('../models/Customer');
const Order      = require('../models/Order');
const verifyJWT  = require('../middleware/verifyJWT');
// const requireRole = require('../middleware/requireRole');  // if you want role checks

const router = express.Router();

// Middleware to verify if it's a customer user
const isCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.userId);
    if (!customer) {
      return res.status(403).json({ msg: 'Access denied. Customer only.' });
    }
    next();
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// GET /api/customer/restaurants
router.get(
  '/restaurants',
  verifyJWT, 
  isCustomer,      // + requireRole('customer') if desired
  async (req, res) => {
    const list = await Restaurant.find({}, 'name phone email');
    res.json(list);
  }
);

// GET /api/customer/restaurants/:restaurantId/menu
router.get(
  '/restaurants/:restaurantId/menu',
  verifyJWT,
  isCustomer,
  async (req, res) => {
    const items = await MenuItem.find(
      { restaurant: req.params.restaurantId },
      'name description price'
    );
    res.json(items);
  }
);

// POST /api/customer/orders
router.post(
  '/orders',
  verifyJWT,
  isCustomer,
  async (req, res) => {
    const { restaurantId, items } = req.body;
    // items = [{ menuItemId: '…', quantity: 2 }, …]
    const order = new Order({
      customer:  req.userId,
      restaurant: restaurantId,
      items:      items.map(i => ({ menuItem: i.menuItemId, quantity: i.quantity }))
    });
    await order.save();
    res.json({ msg: 'Order placed', order });
  }
);

// GET /api/customer/orders/details/:orderId
router.get(
  '/orders/details/:orderId',
  verifyJWT,
  isCustomer,
  async (req, res) => {
    const order = await Order.findOne({
      _id: req.params.orderId,
      customer: req.userId
    })
    .populate('restaurant', 'name email phone')
    .populate('items.menuItem', 'name description price');

    if (!order) return res.status(404).json({ msg: 'Order not found' });

    res.json({
      _id: order._id,
      restaurant: order.restaurant,
      items: order.items,
      status: order.status,
      createdAt: order.createdAt
    });
  }
);

// DELETE /api/customer/orders/cancel/:orderId
router.delete(
  '/orders/cancel/:orderId',
  verifyJWT,
  isCustomer,
  async (req, res) => {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.orderId, customer: req.userId },
      { status: 'cancelled' },
      { new: true }
    );
    if (!order) return res.status(404).json({ msg: 'Order not found' });
    res.json({ msg: 'Order cancelled', order });
  }
);

module.exports = router;
