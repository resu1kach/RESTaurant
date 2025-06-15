require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const routes   = require('./routes/customerRoutes');

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Customer MongoDB connected'))
  .catch(err => console.error(err));

app.use('/customer', routes);

app.listen(process.env.PORT, () =>
  console.log(`Customer Microservice listening on ${process.env.PORT}`)
);
