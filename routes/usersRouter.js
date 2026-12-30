const express = require('express');
const router = express.Router();
const User = require('../models/userModel');
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const isLoggedIn = require("../middlewares/isLoggedIn");
const isAdmin = require("../middlewares/isAdmin");
const cookieOptions = require("../utils/cookie");

function signIn(res, user) {
    const token = jwt.sign({ email: user.email, userid: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, cookieOptions);
}

router.get('/', (req, res) => {
    res.send("Hey Its Working");
});

// Registration Route
router.post('/register', async (req, res) => {

    const { fullname, password } = req.body;
    const email = String(req.body.email || "").trim().toLowerCase();

    if (!fullname || !email || !password || password.length < 6) {
        return res.status(400).send("Name, email and a password of 6+ characters are required");
    }

    if (await User.findOne({ email })) {
        return res.status(409).send("User already exists");
    }

    const user = await User.create({ fullname, email, password: await bcrypt.hash(password, 12) });

    signIn(res, user);
    res.status(201).send("User Registered Successfully");

});

router.post("/login", async (req, res) => {

    const typed = String(req.body.email || "").trim();
    // exact match too, for accounts created before emails were lowercased
    const user = await User.findOne({ email: { $in: [typed, typed.toLowerCase()] } });

    if (!user || !(await bcrypt.compare(String(req.body.password || ""), user.password))) {
        return res.status(401).send("Invalid Email or Password");
    }

    signIn(res, user);
    res.send("Login Successful");

});

router.get("/logout", (req, res) => {

    res.clearCookie("token");

    res.redirect("/");

});

router.get("/profile", isLoggedIn, async (req, res) => {

    const user = await User
    .findById(req.user.userid)
    .select("-password");

    res.send(user);

});
router.get("/admin",
    isLoggedIn,
    isAdmin,
    (req, res) => {
        res.send("Welcome Admin");
    }
);
module.exports = router;