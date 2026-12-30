const express=require('express');
const router=express.Router();
const ownerModel=require('../models/ownerModel');
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const cookieOptions = require("../utils/cookie");
router.get('/',(req,res)=>{
    res.send("Hey Its Working");
});

// Create the first owner with: npm run create-owner
router.post("/login", async (req, res) => {

    const email = String(req.body.email || "").trim();
    const password = String(req.body.password || "");

    const owner = await ownerModel.findOne({ email: { $in: [email, email.toLowerCase()] } });
    let ok = false;

    if (owner && owner.password) {
        if (owner.password.startsWith("$2")) {
            ok = await bcrypt.compare(password, owner.password);
        } else if (owner.password === password) {
            // older plain-text password: hash it now
            owner.password = await bcrypt.hash(password, 12);
            await owner.save();
            ok = true;
        }
    }

    if (!ok) {
        return res.status(401).send("Invalid Email or Password");
    }

    const token = jwt.sign({ ownerid: owner._id, email: owner.email }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, cookieOptions);
    res.send("Owner Login Successful");

});

module.exports = router;
