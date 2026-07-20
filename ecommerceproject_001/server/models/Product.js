import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        isbn: {
            type: String,
            required: true,
        },
        author: {
            type: String,
            required: true,
        },
        listPrice: {
            type: Number,
            required: true,
        },
        price: {
            type: Number,
            required: true,
        },
        price50: {          // discount price when qty is 50-99
            type: Number,
            required: true,
        },
        price100: {         // discount price when qty is 100+
            type: Number,
            required: true,
        },
        imageUrl: {
            type: String,
            default: "",
        },
        categoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "category",    // link to category model
            required: true,
        },
        coverTypeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "covertype",   // link to covertype model
            required: true,
        },
    },
    { timestamps: true }
);

const ProductModel = mongoose.model("product", ProductSchema);

export default ProductModel;