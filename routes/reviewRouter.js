const express = require("express");
const router = express.Router();

const Review = require("../models/reviewModel");
const Product = require("../models/productModel");
const isLoggedIn = require("../middlewares/isLoggedIn");

/* ===========================================
   Helper Function
   Update Product Rating
=========================================== */

async function updateProductRating(productId) {

    const reviews = await Review.find({ product: productId });

    const numReviews = reviews.length;

    let averageRating = 0;

    if (numReviews > 0) {

        const totalRating = reviews.reduce((sum, review) => {

            return sum + review.rating;

        }, 0);

        averageRating = totalRating / numReviews;

    }

    await Product.findByIdAndUpdate(productId, {

        averageRating,
        numReviews

    });

}

/* ===========================================
   Add Review
=========================================== */

router.post("/:productId", isLoggedIn, async (req, res) => {

    try {

        const { rating, comment } = req.body;

        const product = await Product.findById(req.params.productId);

        if (!product) {

            return res.status(404).json({

                success: false,
                message: "Product not found"

            });

        }

        if (!rating || rating < 1 || rating > 5) {

            return res.status(400).json({

                success: false,
                message: "Rating must be between 1 and 5"

            });

        }

        if (!comment) {

            return res.status(400).json({

                success: false,
                message: "Comment is required"

            });

        }

        const existingReview = await Review.findOne({

            user: req.user._id,
            product: req.params.productId

        });

        if (existingReview) {

            return res.status(400).json({

                success: false,
                message: "You have already reviewed this product"

            });

        }

        const review = await Review.create({

            user: req.user._id,
            product: req.params.productId,
            rating,
            comment

        });

        await updateProductRating(req.params.productId);

        res.status(201).json({

            success: true,
            message: "Review added successfully",
            review

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,
            error: err.message

        });

    }

});

/* ===========================================
   Get Reviews of a Product
=========================================== */

router.get("/:productId", async (req, res) => {

    try {

        const reviews = await Review.find({

            product: req.params.productId

        }).populate("user", "fullname");

        res.json({

            success: true,
            totalReviews: reviews.length,
            reviews

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,
            error: err.message

        });

    }

});

/* ===========================================
   Update Review
=========================================== */

router.put("/:reviewId", isLoggedIn, async (req, res) => {

    try {

        const review = await Review.findById(req.params.reviewId);

        if (!review) {

            return res.status(404).json({

                success: false,
                message: "Review not found"

            });

        }

        if (review.user.toString() !== req.user._id.toString()) {

            return res.status(403).json({

                success: false,
                message: "Unauthorized"

            });

        }

        if (req.body.rating) {

            if (req.body.rating < 1 || req.body.rating > 5) {

                return res.status(400).json({

                    success: false,
                    message: "Rating must be between 1 and 5"

                });

            }

            review.rating = req.body.rating;

        }

        if (req.body.comment) {

            review.comment = req.body.comment;

        }

        await review.save();

        await updateProductRating(review.product);

        res.json({

            success: true,
            message: "Review updated successfully",
            review

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,
            error: err.message

        });

    }

});

/* ===========================================
   Delete Review
=========================================== */

router.delete("/:reviewId", isLoggedIn, async (req, res) => {

    try {

        const review = await Review.findById(req.params.reviewId);

        if (!review) {

            return res.status(404).json({

                success: false,
                message: "Review not found"

            });

        }

        if (review.user.toString() !== req.user._id.toString()) {

            return res.status(403).json({

                success: false,
                message: "Unauthorized"

            });

        }

        const productId = review.product;

        await review.deleteOne();

        await updateProductRating(productId);

        res.json({

            success: true,
            message: "Review deleted successfully"

        });

    }

    catch (err) {

        res.status(500).json({

            success: false,
            error: err.message

        });

    }

});

module.exports = router;