const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products'); // Import products routing

const app = express();
const PORT = process.env.PORT || 10000;
const orderRoutes = require('./routes/orders');
app.listen(PORT, () => {
    console.log(`Backend Application engine spinning up securely on port ${PORT}`);
});
app.use('/api/orders', orderRoutes); // Mount beneath your existing product routes

app.use(cors());
app.use(express.json());

// Mount API Pipeline Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes); // Mount Product Catalog Endpoint

app.get('/api/health', (req, res) => {
    res.json({ status: "ONLINE", message: "E-commerce core systems functioning perfectly" });
});

app.get('/', (req, res) => {
    res.send('Backend Application engine spinning up securely!');
});
