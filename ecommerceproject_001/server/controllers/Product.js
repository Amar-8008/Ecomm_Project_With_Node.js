import ProductModel from "../models/product.js";
import multer from "multer";
import path from "path";
import fs from "fs";

// ─── MULTER SETUP (image save karne ke liye) ───────────────────────────────
// MVC mein wwwroot/images/products tha, yahan uploads/products folder hai
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = "uploads/products";
        // folder exist nahi toh bana do
        if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath, { recursive: true });
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // MVC mein GUID tha, yahan Date.now() + random = unique name
        const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueName + path.extname(file.originalname)); // e.g. 1234567890-123456789.jpg
    },
});

export const upload = multer({ storage });
// ────────────────────────────────────────────────────────────────────────────

// CREATE
export const CreateProduct = async (req, res) => {
    try {
        const imageUrl = req.file ? req.file.path : ""; // multer ne file save ki toh path milega

        const productData = await ProductModel.create({
            title: req.body.title,
            description: req.body.description,
            isbn: req.body.isbn,
            author: req.body.author,
            listPrice: req.body.listPrice,
            price: req.body.price,
            price50: req.body.price50,
            price100: req.body.price100,
            imageUrl: imageUrl,
            categoryId: req.body.categoryId,
            coverTypeId: req.body.coverTypeId,
        });

        if (productData) res.status(201).send({ message: "Product Created !!!" });
        else res.status(400).send({ message: "Unable to create Product...!" });
    } catch (error) {
        console.log(error?.message);
    }
};

// UPDATE
export const UpdateProduct = async (req, res) => {
    try {
        // agar new image upload ki hai toh purani delete karo (MVC wala same logic)
        if (req.file) {
            const oldProduct = await ProductModel.findById(req.body._id);
            if (oldProduct?.imageUrl && fs.existsSync(oldProduct.imageUrl)) {
                fs.unlinkSync(oldProduct.imageUrl); // purani image delete
            }
        }

        const updateData = {
            title: req.body.title,
            description: req.body.description,
            isbn: req.body.isbn,
            author: req.body.author,
            listPrice: req.body.listPrice,
            price: req.body.price,
            price50: req.body.price50,
            price100: req.body.price100,
            categoryId: req.body.categoryId,
            coverTypeId: req.body.coverTypeId,
        };

        // nai image hai toh update karo, nahi toh purani rehne do
        if (req.file) updateData.imageUrl = req.file.path;

        const productData = await ProductModel.findByIdAndUpdate(
            { _id: req.body._id },
            updateData
        );

        if (productData) res.status(200).send({ message: "Product Updated...!" });
        else res.status(400).send({ message: "Unable to Update Product...!" });
    } catch (error) {
        console.log(error?.message);
    }
};

// DELETE
export const DeleteProduct = async (req, res) => {
    try {
        const product = await ProductModel.findById(req.body._id);

        // image bhi delete karo folder se (MVC wala same logic)
        if (product?.imageUrl && fs.existsSync(product.imageUrl)) {
            fs.unlinkSync(product.imageUrl);
        }

        const productData = await ProductModel.deleteOne({ _id: req.body._id });
        if (productData) res.status(200).send({ message: "Product Deleted..!" });
        else res.status(400).send({ message: "Unable to delete Product..!" });
    } catch (error) {
        console.log(error?.message);
    }
};

// GET ALL  (.populate = MVC ka includeProperties jaisa - related data bhi aata hai)
export const GetProducts = async (req, res) => {
    try {
        const productData = await ProductModel.find()
            .populate("categoryId")    // category ka poora object aayega sirf id nahi
            .populate("coverTypeId");  // covertype ka poora object aayega
        res.status(200).send({ productData });
    } catch (error) {
        console.log(error?.message);
    }
};

// GET ONE (detail page ke liye)
export const GetProductById = async (req, res) => {
    try {
        const productData = await ProductModel.findById(req.params.id)
            .populate("categoryId")
            .populate("coverTypeId");
        if (productData) res.status(200).send({ productData });
        else res.status(404).send({ message: "Product not found..!" });
    } catch (error) {
        console.log(error?.message);
    }
};