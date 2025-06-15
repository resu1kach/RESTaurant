require('dotenv').config();
const express = require('express');
const httpProxy = require('http-proxy');
const cors = require('cors');

const app = express();
const proxy = httpProxy.createProxyServer();
app.use(cors());

// ========== USER AUTH SERVICE ==========
app.use('/user', (req, res) => {
    proxy.web(req, res, {
        target: process.env.USER_SERVICE,
        changeOrigin: true
    });
});

// ========== CUSTOMER SERVICE ==========
app.use('/customer', (req, res) => {
    // Remove '/customer' prefix from the path
    req.url = req.url.replace(/^\/customer/, '');
    proxy.web(req, res, {
        target: process.env.CUSTOMER_SERVICE,
        changeOrigin: true
    });
});

// ========== RESTAURANT SERVICE ==========
app.use('/restaurant', (req, res) => {
    // Remove '/restaurant' prefix from the path
    req.url = req.url.replace(/^\/restaurant/, '');
    proxy.web(req, res, {
        target: process.env.RESTAURANT_SERVICE,
        changeOrigin: true
    });
});

// Error handling
proxy.on('error', (err, req, res) => {
    console.error('Proxy error:', err);
    res.status(500).send('Proxy error');
});

// ========== Start the Gateway ==========
app.listen(process.env.PORT, () => {
    console.log(`API Gateway running on port ${process.env.PORT}`);
});
