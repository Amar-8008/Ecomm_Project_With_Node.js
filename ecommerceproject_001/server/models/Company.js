import mongoose from "mongoose";

const CompanySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        streetAddress: {
            type: String,
            default: "",
        },
        city: {
            type: String,
            default: "",
        },
        state: {
            type: String,
            default: "",
        },
        phoneNumber: {
            type: String,
            default: "",
        },
        postalCode: {
            type: String,
            default: "",
        },
        isAuthorizedCompany: {
            type: Boolean,
            default: false,     // company user ko delay payment milti hai agar true hai
        },
    },
    { timestamps: true }
);

const CompanyModel = mongoose.model("company", CompanySchema);

export default CompanyModel;