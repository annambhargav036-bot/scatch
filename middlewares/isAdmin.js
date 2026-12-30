const User = require("../models/userModel");

async function isAdmin(req, res, next) {
    try {
        const user = await User.findById(req.user.userid);

        if (!user) {
            return res.send("User not found");
        }

        if (user.role !== "admin") {
            return res.send("Access Denied");
        }

        next();
    } catch (err) {
        console.error(err);
        return res.status(500).send("Internal Server Error");
    }
}

module.exports = isAdmin;
