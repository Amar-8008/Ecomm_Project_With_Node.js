import ApplicationUser from "../models/applicationUser.js";
import bcrypt from "bcryptjs";
export const GetUsers = async (req, res) => {
    try {
        const userList = await ApplicationUser.find()
            .select('-password')
            .populate('companyId');
        res.render("user/index", { title: "Users", userList });
    } catch (err) {
        res.status(500).send("Error: " + err.message);
    }
};

export const RegisterUser = async (req, res) => {
    try {
        const existing = await ApplicationUser.findOne({ email: req.body.email });
        if (existing) return res.status(400).json({ message: "Email already exists!" });

        const hashedPassword = await bcrypt.hash(req.body.password, 10);

        // ─── ADMIN LOGIC ───────────────────────────────────────────────────────
        
        //const role = req.body.role || "Admin_User";   //make admin commented after admin user made...
       const role = req.body.role || "Individual_User"; 
        // ──────────────────────────────────────────────────────────────────────

        await ApplicationUser.create({
            name: req.body.name,
            email: req.body.email,
            password: hashedPassword,
            role: role,
            phoneNumber: req.body.phoneNumber || "",
            streetAddress: req.body.streetAddress || "",
            city: req.body.city || "",
            state: req.body.state || "",
            postalCode: req.body.postalCode || "",
            companyId: req.body.companyId || null,
        });

        res.json({ message: "User Registered Successfully!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
//edit profile

export const GetEditProfile = async (req, res) => {
    try {
        const user = await ApplicationUser.findById(req.session.user._id).select('-password');
        res.render("user/editProfile", { title: "Edit Profile", user });
    } catch (err) {
        res.status(500).send("Error: " + err.message);
    }
};
 
// POST - Edit Profile save
export const PostEditProfile = async (req, res) => {
    try {
        const { _id, name, email, phoneNumber, streetAddress, city, state, postalCode } = req.body;
 
        await ApplicationUser.findByIdAndUpdate(_id, {
            name, email, phoneNumber, streetAddress, city, state, postalCode
        });
 
        // Session update 
        req.session.user.name = name;
        req.session.user.email = email;
 
        res.json({ message: "Profile Updated Successfully!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
 
// POST - Change Password
export const ChangePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
 
        const user = await ApplicationUser.findById(req.session.user._id);
        if (!user) return res.status(400).json({ message: "User not found!" });
 
        // Old password check
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) return res.status(400).json({ message: "Old password is incorrect!" });
 
        // New password hash karke save
        const hashed = await bcrypt.hash(newPassword, 10);
        await ApplicationUser.findByIdAndUpdate(req.session.user._id, { password: hashed });
 
        res.json({ message: "Password Updated! Please login again." });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



export const LoginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await ApplicationUser.findOne({ email });
        if (!user) return res.status(400).json({ message: "User not found!" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Wrong password!" });

        // ─── SESSION MEIN USER STORE KARO (NAYA ADD KIYA) ────────────────────
        req.session.user = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        };
        // ─────────────────────────────────────────────────────────────────────

        const { password: _, ...userWithoutPassword } = user._doc;
        res.json({ message: "Login Successful!", user: userWithoutPassword });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const UpdateUser = async (req, res) => {
    try {
        const { _id, ...rest } = req.body;
        await ApplicationUser.findByIdAndUpdate(_id, rest);
        res.json({ message: "User Updated!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const DeleteUser = async (req, res) => {
    try {
        const { _id } = req.body;
        await ApplicationUser.findByIdAndDelete(_id);
        res.json({ message: "User Deleted!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

export const ForgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
 const { default: ApplicationUserModel } = await import("../models/applicationUser.js");
        const user = await ApplicationUserModel.findOne({ email });
        if (!user) return res.status(404).json({ message: "Email not found!" });

        // Random new password generate karo
        const newPassword = Math.random().toString(36).slice(-8);

        // Hash karke save karo
        const bcrypt = await import("bcryptjs");
        const hashed = await bcrypt.default.hash(newPassword, 10);
        user.password = hashed;
        await user.save();

        // Email bhejo
        const nodemailer = await import("nodemailer");
        const transporter = nodemailer.default.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Your New Password - Book Ha",
            html: `
                <div style="font-family:sans-serif; padding:20px;">
                    <h3>Password Reset</h3>
                    <p>Your new password is: <strong>${newPassword}</strong></p>
                    <p>Please login and change your password immediately.</p>
                </div>`
        });

        res.status(200).json({ message: "New password sent to email!" });

    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};