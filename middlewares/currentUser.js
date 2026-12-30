const jwt = require("jsonwebtoken");

// Tells the views who is signed in, without blocking anyone
module.exports = (req, res, next) => {
    res.locals.user = null;
    res.locals.owner = null;
    try {
        const decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
        if (decoded.userid) res.locals.user = decoded;
        if (decoded.ownerid) res.locals.owner = decoded;
    } catch (err) {
        // not signed in
    }
    next();
};
