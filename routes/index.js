const express = require("express");
const router = express.Router();
const Product = require("../models/productModel");
const User = require("../models/userModel");
const Order = require("../models/orderModel");
const Review = require("../models/reviewModel");
const { cartTotal } = require("../utils/money");

const customer = (req, res, next) => (res.locals.user ? next() : res.redirect("/login"));
const owner = (req, res, next) => (res.locals.owner ? next() : res.redirect("/owner/login"));
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", async (req, res) => {
    const products = await Product.find().sort({ createdAt: -1 }).limit(8);
    res.render("index", { products });
});

router.get("/shop", async (req, res) => {
    const q = String(req.query.q || "");
    const category = String(req.query.category || "");
    const filter = {};
    if (q) filter.name = { $regex: escapeRegex(q), $options: "i" };
    if (category) filter.category = category;

    const [products, categories] = await Promise.all([
        Product.find(filter).sort({ createdAt: -1 }),
        Product.distinct("category")
    ]);
    res.render("shop", { products, categories: categories.filter(Boolean), q, category });
});

router.get("/product/:id", async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).send("Product not found");
    const reviews = await Review.find({ product: product._id }).populate("user", "fullname").sort({ createdAt: -1 });
    res.render("product", { product, reviews });
});

router.get("/login", (req, res) => res.render("login", { mode: "login" }));
router.get("/register", (req, res) => res.render("login", { mode: "register" }));
router.get("/owner/login", (req, res) => res.render("login", { mode: "owner" }));

router.get("/my-cart", customer, async (req, res) => {
    const user = await User.findById(res.locals.user.userid).populate("cart.product");
    if (!user) return res.redirect("/users/logout");
    const items = user.cart.filter((i) => i.product);
    res.render("cart", { items, total: cartTotal(items) });
});

router.get("/my-wishlist", customer, async (req, res) => {
    const user = await User.findById(res.locals.user.userid).populate("wishlist");
    if (!user) return res.redirect("/users/logout");
    res.render("wishlist", { products: user.wishlist });
});

router.get("/account", customer, async (req, res) => {
    const user = await User.findById(res.locals.user.userid).select("-password");
    if (!user) return res.redirect("/users/logout");
    const orders = await Order.find({ user: user._id }).populate("items.product").sort({ createdAt: -1 });
    res.render("account", { account: user, orders });
});

router.get("/owner", owner, async (req, res) => {
    const [products, orders, users] = await Promise.all([
        Product.find().sort({ createdAt: -1 }),
        Order.find().populate("user", "fullname email").populate("items.product").sort({ createdAt: -1 }),
        User.countDocuments()
    ]);
    const revenue = orders.filter((o) => o.status === "Delivered").reduce((s, o) => s + o.totalAmount, 0);
    res.render("owner", { products, orders, users, revenue, statuses: Order.schema.path("status").enumValues });
});

module.exports = router;
