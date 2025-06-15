const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  name:     String,
  phone:    String,
  email:    String,
  username: String   // if you ever want to show a handle
});

// This will use the "restaurants" collection under the hood
module.exports = mongoose.model('Restaurant', restaurantSchema);
