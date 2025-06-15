require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const verifyJWT = require('./middleware/verifyJWT');

const app = express();
app.use(express.json());

// Connect to DB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error', err));

// Routes
app.use('/user',   require('./route/userRoute'));

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});