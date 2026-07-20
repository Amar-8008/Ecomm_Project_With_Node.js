import Category from "../models/category.js";

export const GetCategories = async (req, res) => {
    try {
        const categories = await Category.find();
        res.render("category/index", { title: "Category", categories });
    } catch (err) {
        res.status(500).send("Error: " + err.message);
    }
};

export const CreateCategory = async (req, res) => {
    try {
        const { name } = req.body;
        await Category.create({ name });
        res.json({ message: "Category Created !!!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const UpdateCategory = async (req, res) => {
    try {
        const { _id, name } = req.body;
        await Category.findByIdAndUpdate(_id, { name });
        res.json({ message: "Category Updated !!!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const DeleteCategory = async (req, res) => {
    try {
        const { _id } = req.body;
        await Category.findByIdAndDelete(_id);
        res.json({ message: "Category Deleted !!!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};