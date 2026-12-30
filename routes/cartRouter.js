const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const User = require("../models/userModel");
const Product = require("../models/productModel");
const isLoggedIn = require("../middlewares/isLoggedIn");
const { cartTotal } = require("../utils/money");

/* ===========================
   Add Product to Cart
=========================== */

router.post("/add/:productId", isLoggedIn, async (req, res) => {

    try {

        const { productId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Product ID"
            });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        if (product.stock <= 0) {
            return res.status(400).json({
                success: false,
                message: "Product is out of stock"
            });
        }

        const existingItem = user.cart.find(
            item => item.product.toString() === productId
        );

        if (existingItem) {

            if (existingItem.quantity >= product.stock) {
                return res.status(400).json({
                    success: false,
                    message: "Maximum available stock reached"
                });
            }

            existingItem.quantity++;

        } else {

            user.cart.push({
                product: productId,
                quantity: 1
            });

        }

        await user.save();

        await user.populate("cart.product");

        const totalAmount = cartTotal(user.cart);

        return res.status(200).json({
            success: true,
            message: "Product added to cart successfully",
            totalAmount,
            cart: user.cart
        });

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            error: err.message
        });

    }

});


/* ===========================
   Get Cart
=========================== */

router.get("/", isLoggedIn, async (req, res) => {

    try {

        const user = await User.findById(req.user._id)
            .populate("cart.product");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const totalAmount = cartTotal(user.cart);

        return res.status(200).json({
            success: true,
            count: user.cart.length,
            totalAmount,
            cart: user.cart
        });

    } catch (err) {

        return res.status(500).json({
            success: false,
            error: err.message
        });

    }

});


/* ===========================
   Increase Quantity
=========================== */

router.patch("/increase/:productId", isLoggedIn, async (req, res) => {

    try {

        const user = await User.findById(req.user._id);

        const product = await Product.findById(req.params.productId);

        if (!user || !product) {
            return res.status(404).json({
                success: false,
                message: "User or Product not found"
            });
        }

        const item = user.cart.find(
            item => item.product.toString() === req.params.productId
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Product not found in cart"
            });
        }

        if (item.quantity >= product.stock) {
            return res.status(400).json({
                success: false,
                message: "Maximum available stock reached"
            });
        }

        item.quantity++;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Quantity increased"
        });

    } catch (err) {

        return res.status(500).json({
            success: false,
            error: err.message
        });

    }

});


/* ===========================
   Decrease Quantity
=========================== */

router.patch("/decrease/:productId", isLoggedIn, async (req, res) => {

    try {

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const item = user.cart.find(
            item => item.product.toString() === req.params.productId
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Product not found in cart"
            });
        }

        if (item.quantity > 1) {

            item.quantity--;

        } else {

            user.cart = user.cart.filter(
                item => item.product.toString() !== req.params.productId
            );

        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Quantity decreased"
        });

    } catch (err) {

        return res.status(500).json({
            success: false,
            error: err.message
        });

    }

});


/* ===========================
   Remove Product
=========================== */

router.delete("/remove/:productId", isLoggedIn, async (req, res) => {

    try {

        const user = await User.findById(req.user._id);

        user.cart = user.cart.filter(
            item => item.product.toString() !== req.params.productId
        );

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Product removed from cart"
        });

    } catch (err) {

        return res.status(500).json({
            success: false,
            error: err.message
        });

    }

});


/* ===========================
   Clear Cart
=========================== */

router.delete("/clear", isLoggedIn, async (req, res) => {

    try {

        const user = await User.findById(req.user._id);

        user.cart = [];

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully"
        });

    } catch (err) {

        return res.status(500).json({
            success: false,
            error: err.message
        });

    }

});

module.exports = router;