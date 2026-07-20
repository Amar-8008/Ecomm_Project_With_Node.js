
import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import expressLayouts from "express-ejs-layouts";
import session from "express-session";
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { CreateCategory, UpdateCategory, DeleteCategory, GetCategories } from "./controllers/category.js";
import { CreateCoverType, UpdateCoverType, DeleteCoverType, GetCoverTypes } from "./controllers/coverType.js";
import { CreateProduct, UpdateProduct, DeleteProduct, GetProducts, GetProductById, upload } from "./controllers/product.js";
import { CreateCompany, UpdateCompany, DeleteCompany, GetCompanies } from "./controllers/company.js";
import { RegisterUser, LoginUser, UpdateUser, DeleteUser, GetUsers, GetEditProfile, PostEditProfile, ChangePassword,ForgotPassword  } from "./controllers/applicationUser.js";
import { AddToCart, PlusCart, MinusCart, DeleteFromCart, GetCartByUser, UpdateCartSelection } from "./controllers/shoppingCart.js";
import { PlaceOrder, UpdateOrderStatus, GetAllOrders, GetOrdersByUser, GetOrderDetails,OrderConfirmation  } from "./controllers/order.js";


const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// ─── SESSION SETUP (NAYA ADD KIYA) ───────────────────────────────────────────
app.use(session({
    secret: "bookshop_secret_key",
    resave: false,
    saveUninitialized: false,
}));

// ─── SESSION KO SARI EJS FILES MEIN AVAILABLE KARAO (NAYA ADD KIYA) ──────────
// Isse layout.ejs mein session.user directly use kar sakte hain
app.use((req, res, next) => {
    res.locals.session = req.session;
    next();
});
// ─────────────────────────────────────────────────────────────────────────────

app.use(expressLayouts);
app.set("layout", "layout");
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use("/uploads", express.static("uploads"));

// ─── AUTH MIDDLEWARES (NAYA ADD KIYA) ────────────────────────────────────────

// Login check
const isLoggedIn = (req, res, next) => {
    if (!req.session.user) return res.redirect('/user/login');
    next();
};

// Sirf Admin
const isAdmin = (req, res, next) => {
    if (!req.session.user) return res.redirect('/user/login');
    if (req.session.user.role !== 'Admin_User')
        return res.render('accessDenied', { title: 'Access Denied' });
    next();
};

// Admin + Employee
const isAdminOrEmployee = (req, res, next) => {
    if (!req.session.user) return res.redirect('/user/login');
    const allowed = ['Admin_User', 'Employee_User'];
    if (!allowed.includes(req.session.user.role))
        return res.render('accessDenied', { title: 'Access Denied' });
    next();
};
// ─────────────────────────────────────────────────────────────────────────────

// ── EJS PAGE ROUTES ───────────────────────────────────────────────────────────

// Home - sab dekh sakte hain
app.get("/", async (req, res) => {
    try {
        const { default: ProductModel } = await import("./models/product.js");
        const productList = await ProductModel.find().populate("categoryId").populate("coverTypeId");
        res.render("home", { title: "Home", productList, activePage: "home" });
    } catch (error) {
        console.log(error.message);
    }
});

// About - sab dekh sakte hain
app.get("/about", (req, res) => {
    res.render("about", { title: "About" });
});

// Product Detail - sab dekh sakte hain
app.get('/product/details/:id', async (req, res) => {
    try {
        const { default: ProductModel } = await import('./models/product.js');
        const product = await ProductModel.findById(req.params.id).populate('categoryId').populate('coverTypeId');
        if (!product) return res.redirect('/product');
        res.render('home/details', { title: product.title, product, activePage: 'home' });
    } catch (error) {
        console.log(error?.message);
    }
});

// ─── CATEGORY - isAdminOrEmployee middleware lagaya (NAYA) ───────────────────
app.get('/category', isAdminOrEmployee, async (req, res) => {
    try {
        const { default: CategoryModel } = await import('./models/category.js');
        const categoryList = await CategoryModel.find();
        res.render('category/index', { title: 'Category', categoryList, activePage: 'category' });
    } catch (error) {
        console.log(error?.message);
    }
});

// ─── COVERTYPE - isAdminOrEmployee middleware lagaya (NAYA) ──────────────────
app.get('/covertype', isAdminOrEmployee, async (req, res) => {
    try {
        const { default: CoverTypeModel } = await import('./models/coverType.js');
        const coverTypeList = await CoverTypeModel.find();
        res.render('covertype/index', { title: 'Cover Type', coverTypeList, activePage: 'covertype' });
    } catch (error) {
        console.log(error?.message);
    }
});

// ─── PRODUCT - isAdminOrEmployee middleware lagaya (NAYA) ────────────────────
app.get('/product', isAdminOrEmployee, async (req, res) => {
    try {
        const { default: ProductModel } = await import('./models/product.js');
        const { default: CategoryModel } = await import('./models/category.js');
        const { default: CoverTypeModel } = await import('./models/coverType.js');
        const productList = await ProductModel.find().populate('categoryId').populate('coverTypeId');
        const categoryList = await CategoryModel.find();
        const coverTypeList = await CoverTypeModel.find();
        res.render('product/index', { title: 'Product', productList, categoryList, coverTypeList, activePage: 'product' });
    } catch (error) {
        console.log(error?.message);
    }
});

// ─── COMPANY - isAdmin middleware lagaya (NAYA) ───────────────────────────────
app.get('/company', isAdmin, async (req, res) => {
    try {
        const { default: CompanyModel } = await import('./models/company.js');
        const companyList = await CompanyModel.find();
        res.render('company/index', { title: 'Company', companyList, activePage: 'company' });
    } catch (error) {
        console.log(error?.message);
    }
});

// Company API - register form ke liye
app.get('/api/companies', async (req, res) => {
    const { default: CompanyModel } = await import('./models/company.js');
    const companyData = await CompanyModel.find();
    res.json({ companyData });
});

// ─── USER LIST - isAdmin middleware lagaya (NAYA) ─────────────────────────────
app.get('/user', isAdmin, async (req, res) => {
    try {
        const { default: ApplicationUserModel } = await import('./models/applicationUser.js');
        const userList = await ApplicationUserModel.find().select('-password').populate('companyId');
        res.render('user/index', { title: 'Users', userList, activePage: 'user' });
    } catch (error) {
        console.log(error?.message);
    }
});

// Register + Login page - koi bhi dekh sakta hai
app.get('/user/register', (req, res) => {
    res.render('user/register', { title: 'Register', activePage: 'register' });
});
app.get('/user/login', (req, res) => {
    res.render('user/login', { title: 'Login', activePage: 'login' });
});

// ─── LOGOUT ROUTE (NAYA ADD KIYA) ────────────────────────────────────────────
app.get('/user/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/user/login');
});
// ─────────────────────────────────────────────────────────────────────────────

// Cart
app.get('/cart/:userId', isLoggedIn, async (req, res) => {
    try {
        const { default: ShoppingCartModel } = await import('./models/shoppingCart.js');
        const { default: ApplicationUserModel } = await import('./models/applicationUser.js');
        const cartList = await ShoppingCartModel.find({ applicationUserId: req.params.userId }).populate('productId');
        const currentUser = await ApplicationUserModel.findById(req.params.userId).select('-password');
        res.render('cart/index', { title: 'Shopping Cart', cartList, currentUser, activePage: 'cart' });
    } catch (error) {
        console.log(error.message);
    }
});


//change password
app.get('/user/changePassword', isLoggedIn, (req, res) => {
    res.render('user/changePassword', { title: 'Change Password' });
});

//order confirmation
app.get("/order-confirmation/:orderId", OrderConfirmation);

//forgot password
app.get('/user/forgotPassword', (req, res) => {
    res.render('user/forgotPassword', { title: 'Forgot Password' });
});
app.post('/user/forgotPassword', ForgotPassword);

// ── API ROUTES ────────────────────────────────────────────────────────────────

app.post("/category", CreateCategory);
app.put("/category", UpdateCategory);
app.delete("/category", DeleteCategory);

app.post("/covertype", CreateCoverType);
app.put("/covertype", UpdateCoverType);
app.delete("/covertype", DeleteCoverType);

app.post("/product", upload.single("image"), CreateProduct);
app.put("/product", upload.single("image"), UpdateProduct);
app.delete("/product", DeleteProduct);
app.get("/product/:id", GetProductById);

app.post("/company", CreateCompany);
app.put("/company", UpdateCompany);
app.delete("/company", DeleteCompany);

app.post("/user/register", RegisterUser);
app.post("/user/login", LoginUser);
app.put("/user", UpdateUser);
app.delete("/user", DeleteUser);

app.post("/cart", AddToCart);
app.put("/cart/plus", PlusCart);
app.put("/cart/minus", MinusCart);
app.put("/cart/select", UpdateCartSelection);
app.delete("/cart", DeleteFromCart);
app.get("/api/cart/:userId", GetCartByUser);

app.post("/order", PlaceOrder);
app.put("/order/status", UpdateOrderStatus);
app.get("/order", GetAllOrders);
app.get("/order/user/:userId", GetOrdersByUser);
app.get("/order/:orderId", GetOrderDetails);

app.get("/user/editProfile", GetEditProfile);
app.post("/user/editProfile", PostEditProfile);
app.post("/user/changePassword", ChangePassword);

// ── DATABASE + SERVER ─────────────────────────────────────────────────────────
mongoose.connect(process.env.DB_URL).then(() => {
    console.log("Database Connected ✅");
    app.listen(process.env.PORT, () => {
        console.log("Server running at port : " + process.env.PORT);
    });
});