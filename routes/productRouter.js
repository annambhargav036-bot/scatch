
const express=require('express');
const router=express.Router();

const Product = require("../models/productModel");
const isOwnerLoggedIn = require("../middlewares/isOwnerLoggedIn");
const upload = require("../config/multer");
const { storedImage, removeImage } = require("../utils/images");
router.post(
    "/create",
    isOwnerLoggedIn,
    upload.single("image"),
    async (req, res) => {

        try {

            const {
                name,
                discount,
                bgcolor,
                panelcolor,
                textcolor,
                category,
                brand,
                stock,
                description
            } = req.body;

            if (!name) {
                return res.status(400).json({
                    success: false,
                    message: "Product name is required"
                });
            }

            const price = Number(req.body.price);

            if (Number.isNaN(price)) {
                return res.status(400).json({
                    success: false,
                    message: "Price must be a number"
                });
            }

            if (price <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Price must be greater than 0"
                });
            }

            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Product image is required"
                });
            }

            const product = await Product.create({

                name,
                price,
                discount,
                bgcolor,
                panelcolor,
                textcolor,
                category,
                brand,
                stock,
                description,

                image: storedImage(req.file),

                createdBy: req.owner._id

            });

            return res.status(201).json({

                success: true,
                message: "Product created successfully",
                product

            });

        } catch (err) {

            console.error(err);

            return res.status(500).json({

                success: false,
                message: "Internal Server Error",
                error: err.message

            });

        }

    }
);
router.put(
    "/:id",
    isOwnerLoggedIn,
    upload.single("image"),
    async (req, res) => {

        try {

       const product = await Product.findById(req.params.id);

if (!product) {
    return res.status(404).send("Product not found");
}

if (product.createdBy.toString() !== req.owner._id.toString()) {
    return res.status(403).send("You are not authorized to update this product");
}

// Update text fields

if (req.body.name) {
    product.name = req.body.name;
}

if (req.body.price !== undefined) {

    const price = Number(req.body.price);

    if (isNaN(price) || price <= 0) {
        return res.status(400).json({
            success: false,
            message: "Price must be greater than 0"
        });
    }

    product.price = price;
}

if (req.body.discount !== undefined) {
    product.discount = Number(req.body.discount);
}

if (req.body.bgcolor) {
    product.bgcolor = req.body.bgcolor;
}

if (req.body.panelcolor) {
    product.panelcolor = req.body.panelcolor;
}

if (req.body.textcolor) {
    product.textcolor = req.body.textcolor;
}

if (req.body.category) {
    product.category = req.body.category;
}

if (req.body.brand) {
    product.brand = req.body.brand;
}

if (req.body.stock !== undefined) {

    const stock = Number(req.body.stock);

    if (isNaN(stock) || stock < 0) {
        return res.status(400).json({
            success: false,
            message: "Stock cannot be negative"
        });
    }
    product.stock = stock;
}

if (req.body.description) {
    product.description = req.body.description;
}

// Update image

const oldImage = req.file ? product.image : null;

if (req.file) {
    product.image = storedImage(req.file);
}

        await product.save();
        await removeImage(oldImage);

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });

        } catch (err) {

            console.error(err);

        res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: err.message
        });

        }

    }
);
router.delete(
    "/:id",
    isOwnerLoggedIn,
    async (req, res) => {

        try {

        // Step 2: Find the product
            const product = await Product.findById(req.params.id);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: "Product not found"
                });
            }

            // ⭐ Step 3: Owner verification goes HERE
            if (product.createdBy.toString() !== req.owner._id.toString()) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to delete this product"
                });
            }

            // ⭐ Step 5: Delete product goes HERE
            await product.deleteOne();
            await removeImage(product.image);

            // Step 6: Response
            return res.status(200).json({
                success: true,
                message: "Product deleted successfully"
            });

        } catch (err) {

            console.error(err);

            return res.status(500).json({
                success: false,
                message: "Internal Server Error",
                error: err.message
            });

        }

    }
);
router.get("/search", async(req,res)=>{

    try{

        const keyword=req.query.keyword || "";

        const products=await Product.find({

            name:{
                $regex:String(keyword).replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),
                $options:"i"
            }

        });

        res.status(200).json({

            success:true,

            total:products.length,

            products

        });

    }

    catch(err){

        res.status(500).json({

            success:false,

            error:err.message

        });

    }

});
router.get("/category/:category",async(req,res)=>{

    try{

        const products=await Product.find({

            category:req.params.category

        });

        res.json({

            success:true,

            total:products.length,

            products

        });

    }

    catch(err){

        res.status(500).json({

            success:false,

            error:err.message

        });

    }

});
router.get("/brand/:brand",async(req,res)=>{

    try{

        const products=await Product.find({

            brand:req.params.brand

        });

        res.json({

            success:true,

            total:products.length,

            products

        });

    }

    catch(err){

        res.status(500).json({

            success:false,

            error:err.message

        });

    }

});
router.get("/filter",async(req,res)=>{

    try{

        const min=Number(req.query.min)||0;

        const max=Number(req.query.max)||1000000;

        const products=await Product.find({

            price:{

                $gte:min,

                $lte:max

            }

        });

        res.json({

            success:true,

            total:products.length,

            products

        });

    }

    catch(err){

        res.status(500).json({

            success:false,

            error:err.message

        });

    }

});
router.get("/",async(req,res)=>{

    try{

        const page=Number(req.query.page)||1;

        const limit=Number(req.query.limit)||8;

        const skip=(page-1)*limit;

        const totalProducts=await Product.countDocuments();

        const products=await Product.find()

        .skip(skip)

        .limit(limit);

        res.json({

            success:true,

            currentPage:page,

            totalPages:Math.ceil(totalProducts/limit),

            totalProducts,

            products

        });

    }

    catch(err){

        res.status(500).json({

            success:false,

            error:err.message

        });

    }

});

router.get("/:id", async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, product });
});

module.exports = router;
