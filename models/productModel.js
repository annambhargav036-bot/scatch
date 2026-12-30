const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true
    },

    discount: {
        type: Number,
        default: 0
    },

    bgcolor: {
        type: String,
        default: "#ffffff"
    },

    panelcolor: {
        type: String,
        default: "#ffffff"
    },

    textcolor: {
        type: String,
        default: "#000000"
    },

    category: {
        type: String
    },

    brand: {
        type: String
    },

    stock: {
        type: Number,
        default: 0
    },

    description: {
        type: String
    },

    image: {
        type: String
    },
    averageRating: {
    type: Number,
    default: 0
},

numReviews: {
    type: Number,
    default: 0
},

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Owner",
        required: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Product", productSchema);