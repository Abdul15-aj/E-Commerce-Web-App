const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const { verifyToken } = require('../middleware/authMiddleware');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// 1. PLACE AN ORDER (Protected Client Checkout)
router.post('/checkout', verifyToken, async (req, res) => {
    const { items, total_amount } = req.body; // items array: [{ product_id, quantity, price }]
    const userId = req.user.userId;

    const client = await pool.connect();
    try {
        // Start Atomicity Transaction block
        await client.query('BEGIN');

        // Create the core Order Entry
        const orderRes = await client.query(
            `INSERT INTO orders (user_id, total_amount, status) 
             VALUES ($1, $2, 'pending') RETURNING *`,
            [userId, total_amount]
        );
        const orderId = orderRes.rows[0].id;

        // Loop through items to verify stock availability and save line entries
        for (let item of items) {
            // Verify and decrement stock inventory numbers safely
            const productCheck = await client.query(
                'UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2 AND stock_quantity >= $1 RETURNING name',
                [item.quantity, item.product_id]
            );

            if (productCheck.rowCount === 0) {
                throw new Error(`Transaction aborted: Insufficient stock for item ID ${item.product_id}`);
            }

            // Write Order Item details row
            await client.query(
                `INSERT INTO order_items (order_id, product_id, quantity, price)
                 VALUES ($1, $2, $3, $4)`,
                [orderId, item.product_id, item.quantity, item.price]
            );
        }

        // Commit transaction changes to disk
        await client.query('COMMIT');
        res.status(201).json({ message: 'Order executed successfully!', orderId });
    } catch (err) {
        await client.query('ROLLBACK'); // Restore state cleanly on exceptions
        res.status(400).json({ error: err.message });
    } finally {
        client.release();
    }
});

// 2. GET USER ORDERS HISTORY (Protected Client Tracking view)
router.get('/my-orders', verifyToken, async (req, res) => {
    try {
        const orders = await pool.query(
            'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
            [req.user.userId]
        );
        res.json(orders.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;