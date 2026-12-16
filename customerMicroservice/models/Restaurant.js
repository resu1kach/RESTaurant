const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  name:     String,
  phone:    String,
  email:    { type: String, unique: true },
  username: { type: String, unique: true },
  password: String
});

// This will use the "restaurants" collection under the hood
module.exports = mongoose.model('Restaurant', restaurantSchema);
