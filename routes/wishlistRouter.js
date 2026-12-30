const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const User = require("../models/userModel");
const Product = require("../models/productModel");
const isLoggedIn = require("../middlewares/isLoggedIn");

/* ===========================
   Add Product to Wishlist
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

        const alreadyExists = user.wishlist.some(
            item => item.toString() === productId
        );

        if (alreadyExists) {
            return res.status(400).json({
                success: false,
                message: "Product already exists in wishlist"
            });
        }

        user.wishlist.push(productId);

        await user.save();

        await user.populate("wishlist");

        return res.status(200).json({
            success: true,
            message: "Product added to wishlist",
            wishlist: user.wishlist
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
   Get Wishlist
=========================== */

router.get("/", isLoggedIn, async (req, res) => {

    try {

        const user = await User.findById(req.user._id)
            .populate("wishlist");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            total: user.wishlist.length,
            wishlist: user.wishlist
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
   Remove Product
=========================== */

router.delete("/remove/:productId", isLoggedIn, async (req, res) => {

    try {

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.wishlist = user.wishlist.filter(
            item => item.toString() !== req.params.productId
        );

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Product removed from wishlist"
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
   Clear Wishlist
=========================== */

router.delete("/clear", isLoggedIn, async (req, res) => {

    try {

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.wishlist = [];

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Wishlist cleared successfully"
        });

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            error: err.message
        });

    }

});

module.exports = router;