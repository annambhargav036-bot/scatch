const jwt = require("jsonwebtoken");

function isLoggedIn(req, res, next) {
    if (!req.cookies.token) {
        return res.status(401).send("You must login first");
    }

    try {
        const decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
        if (!decoded.userid) return res.status(401).send("Please login as a customer");
        req.user = { ...decoded, _id: decoded.userid };
        next();
    } catch (err) {
        return res.status(401).send("Invalid Token");
    }
}

module.exports = isLoggedIn;
