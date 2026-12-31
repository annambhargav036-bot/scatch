
const dns = require("dns");

// Use Google DNS before initializing MongoDB
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const bcrypt = require("bcrypt");
const db = require("../config/mongoose-connection");
const Owner = require("../models/ownerModel");

(async () => {
    try {
        const [fullname, email, password] = process.argv.slice(2);

        if (!fullname || !email || !password) {
            console.log(
                'Usage: npm run create-owner -- "Full Name" email password'
            );
            process.exitCode = 1;
            return;
        }

        // Wait until MongoDB is connected
        await db.asPromise();

        const hashedPassword = await bcrypt.hash(password, 12);

        await Owner.findOneAndUpdate(
            { email: email.toLowerCase() },
            {
                fullname,
                email: email.toLowerCase(),
                password: hashedPassword
            },
            { upsert: true, runValidators: true }
        );

        console.log("✅ Owner saved successfully:", email.toLowerCase());

    } catch (error) {
        console.error("❌ Owner creation failed:", error.message);
        process.exitCode = 1;
    } finally {
        await db.close();
    }
})();
