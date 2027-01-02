const dns = require('dns');

dns.setServers(['8.8.8.8', '8.8.4.4']);



require("dotenv").config();

const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");

const cors = require("cors");
if (!process.env.JWT_SECRET) {
    console.error("Set JWT_SECRET in your .env file (see .env.example)");
    process.exit(1);
}

require("./config/mongoose-connection");

const { imageUrl } = require("./utils/images");
const { finalPrice } = require("./utils/money");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.locals.imageUrl = imageUrl;
app.locals.finalPrice = finalPrice;

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
    req.body = req.body || {};
    next();
});
app.use(require("./middlewares/currentUser"));

// APIs
app.use("/owners", require("./routes/ownerRouter"));
app.use("/users", require("./routes/usersRouter"));
app.use("/products", require("./routes/productRouter"));
app.use("/cart", require("./routes/cartRouter"));
app.use("/wishlist", require("./routes/wishlistRouter"));
app.use("/orders", require("./routes/orderRouter"));
app.use("/reviews", require("./routes/reviewRouter"));
app.use("/admin", require("./routes/adminRouter"));

// Pages
app.use("/", require("./routes/index"));

app.use((req, res) => res.status(404).send("Page not found"));
app.use((err, req, res, next) => {
    console.error(err);
    const status = err.status || (err.name === "CastError" || err.name === "MulterError" ? 400 : 500);
    res.status(status).send(status === 500 ? "Something went wrong" : err.message);
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
