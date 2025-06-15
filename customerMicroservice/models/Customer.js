const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: String,
  phone: String,
  email: { type: String, unique: true },
  username: { type: String, unique: true },
  password: String
});

module.exports = mongoose.model('Customer', customerSchema);