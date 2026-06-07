const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const { verifyToken, authorizeAdmin } = require('../middleware/authMiddleware');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// 1. GET ALL PRODUCTS (Public - Any user can browse the catalog)
router.get('/', async (req, res) => {
    try {
        const catalog = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
        res.json(catalog.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. GET SINGLE PRODUCT DETAILS (Public)
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const product = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
        if (product.rows.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.json(product.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. ADD NEW PRODUCT (Admin Only)
router.post('/', verifyToken, authorizeAdmin, async (req, res) => {
    const { name, description, price, stock_quantity, image_url } = req.body;
    try {
        const newProduct = await pool.query(
            `INSERT INTO products (name, description, price, stock_quantity, image_url)
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [name, description, price, stock_quantity, image_url]
        );
        res.status(201).json(newProduct.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. UPDATE PRODUCT INVENTORY (Admin Only)
router.put('/:id', verifyToken, authorizeAdmin, async (req, res) => {
    const { id } = req.params;
    const { name, description, price, stock_quantity, image_url } = req.body;
    try {
        const productCheck = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
        if (productCheck.rows.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        const updatedProduct = await pool.query(
            `UPDATE products 
             SET name = $1, description = $2, price = $3, stock_quantity = $4, image_url = $5
             WHERE id = $6 RETURNING *`,
            [name, description, price, stock_quantity, image_url, id]
        );
        res.json(updatedProduct.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. DELETE PRODUCT FROM CATALOG (Admin Only)
router.delete('/:id', verifyToken, authorizeAdmin, async (req, res) => {
    const { id } = req.params;
    try {
        const deleteOp = await pool.query('DELETE FROM products WHERE id = $1', [id]);
        if (deleteOp.rowCount === 0) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.json({ message: "Product successfully removed from catalog" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;