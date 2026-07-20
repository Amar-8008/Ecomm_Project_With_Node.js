import mongoose from "mongoose";

const ApplicationUserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,       // ek email ek hi baar register ho sakti hai
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: ["Admin_User", "Employee_User", "Company_User", "Individual_User"],
            default: "Individual_User",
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
        postalCode: {
            type: String,
            default: "",
        },
        phoneNumber: {
            type: String,
            default: "",
        },
        companyId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "company",     // optional - sirf Company_User ke liye
            default: null,
        },
    },
    { timestamps: true }
);

const ApplicationUserModel =
    mongoose.models.applicationuser ||
    mongoose.model("applicationuser", ApplicationUserSchema);

export default ApplicationUserModel;