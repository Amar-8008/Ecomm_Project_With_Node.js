import mongoose from "mongoose";

const CoverTypeSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
    },
    { timestamps: true }
);

const CoverTypeModel = mongoose.model("covertype", CoverTypeSchema);

export default CoverTypeModel;