const express = require("express");
const router = express.Router();

const User = require("../models/userModel");
const Product = require("../models/productModel");
const Order = require("../models/orderModel");

const isOwnerLoggedIn = require("../middlewares/isOwnerLoggedIn");
/* ======================================
        Dashboard
====================================== */

router.get("/dashboard", isOwnerLoggedIn, async (req, res) => {

    try {

        const totalUsers = await User.countDocuments();

        const totalProducts = await Product.countDocuments();

        const totalOrders = await Order.countDocuments();

        const pendingOrders = await Order.countDocuments({
            status: "Pending"
        });

        const deliveredOrders = await Order.countDocuments({
            status: "Delivered"
        });

        const cancelledOrders = await Order.countDocuments({
            status: "Cancelled"
        });

        const revenue = await Order.aggregate([

            {
                $match: {
                    status: "Delivered"
                }
            },

            {
                $group: {
                    _id: null,
                    totalRevenue: {
                        $sum: "$totalAmount"
                    }
                }
            }

        ]);

        res.status(200).json({

            success: true,

            dashboard: {

                totalUsers,

                totalProducts,

                totalOrders,

                pendingOrders,

                deliveredOrders,

                cancelledOrders,

                revenue: revenue.length > 0
                    ? revenue[0].totalRevenue
                    : 0

            }

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,

            error: err.message

        });

    }

});
/* ======================================
        Get All Users
====================================== */

router.get("/users", isOwnerLoggedIn, async (req, res) => {

    try {

        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({

            success: true,

            totalUsers: users.length,

            users

        });

    } catch (err) {

        res.status(500).json({

            success: false,

            error: err.message

        });

    }

});
/* ======================================
        Get All Products
====================================== */

router.get("/products", isOwnerLoggedIn, async (req, res) => {

    try {

        const products = await Product.find()
            .sort({ createdAt: -1 });

        res.status(200).json({

            success: true,

            totalProducts: products.length,

            products

        });

    } catch (err) {

        res.status(500).json({

            success: false,

            error: err.message

        });

    }

});
/* ======================================
        Get All Orders
====================================== */

router.get("/orders", isOwnerLoggedIn, async (req, res) => {

    try {

        const orders = await Order.find()
            .populate("user", "fullname email")
            .populate("items.product", "name price image")
            .sort({ createdAt: -1 });

        res.status(200).json({

            success: true,

            totalOrders: orders.length,

            orders

        });

    } catch (err) {

        res.status(500).json({

            success: false,

            error: err.message

        });

    }

});
/* ======================================
        Recent Orders
====================================== */

router.get("/recent-orders", isOwnerLoggedIn, async (req, res) => {

    try {

        const orders = await Order.find()
            .populate("user", "fullname email")
            .sort({ createdAt: -1 })
            .limit(5);

        res.status(200).json({

            success: true,

            orders

        });

    } catch (err) {

        res.status(500).json({

            success: false,

            error: err.message

        });

    }

});
/* ======================================
        Total Revenue
====================================== */

router.get("/revenue", isOwnerLoggedIn, async (req, res) => {

    try {

        const revenue = await Order.aggregate([

            {
                $match: {
                    status: "Delivered"
                }
            },

            {
                $group: {
                    _id: null,
                    totalRevenue: {
                        $sum: "$totalAmount"
                    }
                }
            }

        ]);

        res.status(200).json({

            success: true,

            totalRevenue: revenue.length
                ? revenue[0].totalRevenue
                : 0

        });

    } catch (err) {

        res.status(500).json({

            success: false,
            error: err.message

        });

    }

});
/* ======================================
        Monthly Revenue
====================================== */

router.get("/monthly-revenue", isOwnerLoggedIn, async (req, res) => {

    try {

        const revenue = await Order.aggregate([

            {
                $match: {
                    status: "Delivered"
                }
            },

            {
                $group: {

                    _id: {
                        year: {
                            $year: "$createdAt"
                        },
                        month: {
                            $month: "$createdAt"
                        }
                    },

                    revenue: {
                        $sum: "$totalAmount"
                    }

                }

            },

            {
                $sort: {
                    "_id.year": 1,
                    "_id.month": 1
                }
            }

        ]);

        res.status(200).json({

            success: true,

            revenue

        });

    } catch (err) {

        res.status(500).json({

            success: false,
            error: err.message

        });

    }

});
/* ======================================
        Orders By Status
====================================== */

router.get("/orders-status", isOwnerLoggedIn, async (req, res) => {

    try {

        const orderStatus = await Order.aggregate([

            {
                $group: {

                    _id: "$status",

                    totalOrders: {
                        $sum: 1
                    }

                }

            },

            {
                $sort: {
                    totalOrders: -1
                }
            }

        ]);

        res.status(200).json({

            success: true,

            orderStatus

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,

            error: err.message

        });

    }

});
/* ======================================
        Top Customers
====================================== */

router.get("/top-customers", isOwnerLoggedIn, async (req, res) => {

    try {

        const customers = await Order.aggregate([

            {
                $match: {
                    status: "Delivered"
                }
            },

            {
                $group: {

                    _id: "$user",

                    totalSpent: {
                        $sum: "$totalAmount"
                    },

                    totalOrders: {
                        $sum: 1
                    }

                }

            },

            {
                $sort: {
                    totalSpent: -1
                }
            },

            {
                $limit: 5
            },

            {
                $lookup: {

                    from: "users",

                    localField: "_id",

                    foreignField: "_id",

                    as: "customer"

                }

            },

            {
                $unwind: "$customer"
            },

            {
                $project: {

                    _id: 0,

                    userId: "$customer._id",

                    fullname: "$customer.fullname",

                    email: "$customer.email",

                    totalSpent: 1,

                    totalOrders: 1

                }

            }

        ]);

        res.status(200).json({

            success: true,

            customers

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,

            error: err.message

        });

    }

});
/* ======================================
        Recent Users
====================================== */

router.get("/recent-users", isOwnerLoggedIn, async (req, res) => {

    try {

        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 })
            .limit(5);

        res.status(200).json({

            success: true,

            users

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,

            error: err.message

        });

    }

});
module.exports = router;