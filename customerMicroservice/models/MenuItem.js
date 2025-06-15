const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name:        String,
  description: String,
  price:       Number,
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant'
  }
});

// Matches the "menuitems" collection that your Restaurant MS wrote into
module.exports = mongoose.model('MenuItem', menuItemSchema);
