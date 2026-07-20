import Company from "../models/company.js";

export const GetCompanies = async (req, res) => {
    try {
        const companies = await Company.find();
        res.render("company/index", { title: "Company", companies });
    } catch (err) {
        res.status(500).send("Error: " + err.message);
    }
};

export const CreateCompany = async (req, res) => {
    try {
        await Company.create(req.body);
        res.json({ message: "Company Created !!!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const UpdateCompany = async (req, res) => {
    try {
        const { _id, ...rest } = req.body;
        await Company.findByIdAndUpdate(_id, rest);
        res.json({ message: "Company Updated !!!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const DeleteCompany = async (req, res) => {
    try {
        const { _id } = req.body;
        await Company.findByIdAndDelete(_id);
        res.json({ message: "Company Deleted !!!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};