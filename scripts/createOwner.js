// Usage: npm run create-owner -- "Full Name" owner@example.com password
require("dotenv").config();
const bcrypt = require("bcrypt");
const db = require("../config/mongoose-connection");
const Owner = require("../models/ownerModel");

(async () => {
    const [fullname, email, password] = process.argv.slice(2);
    if (!fullname || !email || !password) {
        console.log('Usage: npm run create-owner -- "Full Name" owner@example.com password');
    } else {
        await Owner.findOneAndUpdate(
            { email: email.toLowerCase() },
            { fullname, password: await bcrypt.hash(password, 12) },
            { upsert: true, runValidators: true }
        );
        console.log("Owner saved:", email.toLowerCase());
    }
    await db.close();
})();
