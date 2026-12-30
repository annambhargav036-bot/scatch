const express = require("express");
const router = express.Router();

const Order = require("../models/orderModel");
const User = require("../models/userModel");

const isLoggedIn = require("../middlewares/isLoggedIn");
const isOwnerLoggedIn = require("../middlewares/isOwnerLoggedIn");
const Product = require("../models/productModel");
const { cartTotal } = require("../utils/money");

const restock = (items) => Promise.all(
    items.map(i => Product.findByIdAndUpdate(i.product, { $inc: { stock: i.quantity } }))
);

/* ==========================================
   Place Order
========================================== */

router.post("/place", isLoggedIn, async (req, res) => {

    try {

        const user = await User.findById(req.user._id)
            .populate("cart.product");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.cart.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Cart is empty"
            });
        }

        const items = user.cart.filter(item => item.product);

        if (items.length === 0) {
            return res.status(400).json({ success: false, message: "Cart is empty" });
        }

        // Reserve stock one product at a time; undo if any of them has run out
        const reserved = [];
        let order;

        try {
            for (const item of items) {
                const updated = await Product.findOneAndUpdate(
                    { _id: item.product._id, stock: { $gte: item.quantity } },
                    { $inc: { stock: -item.quantity } }
                );
                if (!updated) {
                    await restock(reserved);
                    return res.status(400).json({
                        success: false,
                        message: `Not enough stock for ${item.product.name}`
                    });
                }
                reserved.push({ product: item.product._id, quantity: item.quantity });
            }

            order = await Order.create({
                user: user._id,
                items: reserved,
                totalAmount: cartTotal(items)
            });
        } catch (err) {
            await restock(reserved);
            throw err;
        }

        user.cart = [];

        await user.save();

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order
        });

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: err.message
        });

    }

});


/* ==========================================
   Get My Orders
========================================== */

router.get("/my-orders", isLoggedIn, async (req, res) => {

    try {

        const orders = await Order.find({
            user: req.user._id
        })
        .populate("items.product")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalOrders: orders.length,
            orders
        });

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: err.message
        });

    }

});


/* ==========================================
   Get All Orders (Owner)
========================================== */

router.get("/", isOwnerLoggedIn, async (req, res) => {

    try {

        const orders = await Order.find()
            .populate("user", "fullname email")
            .populate("items.product")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalOrders: orders.length,
            orders
        });

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: err.message
        });

    }

});


/* ==========================================
   Update Order Status (Owner)
========================================== */

router.patch("/status/:orderId", isOwnerLoggedIn, async (req, res) => {

    try {

        const { orderId } = req.params;
        const { status } = req.body;

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if (!Order.schema.path("status").enumValues.includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status" });
        }

        if (order.status === "Cancelled" && status !== "Cancelled") {
            return res.status(400).json({ success: false, message: "A cancelled order cannot be reopened" });
        }

        if (status === "Cancelled" && order.status !== "Cancelled") {
            await restock(order.items);
        }

        order.status = status;

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            order
        });

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: err.message
        });

    }

});


/* ==========================================
   Delete Order (Owner)
========================================== */

router.delete("/:orderId", isOwnerLoggedIn, async (req, res) => {

    try {

        const { orderId } = req.params;

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if (!["Cancelled", "Delivered"].includes(order.status)) {
            await restock(order.items);
        }

        await order.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Order deleted successfully"
        });

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: err.message
        });

    }

});

module.exports = router;