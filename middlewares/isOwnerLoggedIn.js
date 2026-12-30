const jwt = require("jsonwebtoken");
const ownerModel = require("../models/ownerModel");

async function isOwnerLoggedIn(req, res, next) {

    try {
     // Step 1: Check if token exists
        if (!req.cookies.token) {
        return res.status(401).send("Please login as owner");
        }   
     // Step 2: Verify JWT
        const decoded = jwt.verify(
            req.cookies.token,
            process.env.JWT_SECRET
        );
     // Step 3: Find owner in database
        const owner = await ownerModel.findById(decoded.ownerid);
        // Step 4: Check if owner exists
        if (!owner) {
            return res.status(401).send("Owner not found");
        }
     // Step 5: Attach owner to request
        req.owner = owner;   
     // Step 6: Continue to next middleware/route
        next();         
    } catch (err) {
     // JWT is invalid, expired, or tampered with
     return res.status(401).send("Invalid Token");

    }

}

module.exports = isOwnerLoggedIn;
