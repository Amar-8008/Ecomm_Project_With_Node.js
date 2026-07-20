import CoverType from "../models/coverType.js";

export const GetCoverTypes = async (req, res) => {
    try {
        const coverTypes = await CoverType.find();
        res.render("covertype/index", { title: "CoverType", coverTypes });
    } catch (err) {
        res.status(500).send("Error: " + err.message);
    }
};

export const CreateCoverType = async (req, res) => {
    try {
        const { name } = req.body;
        await CoverType.create({ name });
        res.json({ message: "CoverType Created !!!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const UpdateCoverType = async (req, res) => {
    try {
        const { _id, name } = req.body;
        await CoverType.findByIdAndUpdate(_id, { name });
        res.json({ message: "CoverType Updated !!!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const DeleteCoverType = async (req, res) => {
    try {
        const { _id } = req.body;
        await CoverType.findByIdAndDelete(_id);
        res.json({ message: "CoverType Deleted !!!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};