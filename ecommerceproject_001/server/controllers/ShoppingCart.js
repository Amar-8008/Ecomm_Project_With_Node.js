import ShoppingCartModel from "../models/shoppingCart.js";

// ADD TO CART
// MVC mein: agar same product already cart mein hai toh count++ karo, nahi toh naya add karo
export const AddToCart = async (req, res) => {
    try {
        // check karo same product already is user ke cart mein hai ya nahi
        const existingCart = await ShoppingCartModel.findOne({
            applicationUserId: req.body.applicationUserId,
            productId: req.body.productId,
        });

        if (existingCart) {
            
          existingCart.count = Number(existingCart.count) + Number(req.body.count || 1);
            await existingCart.save();
            res.status(200).send({ message: "Cart Updated (quantity increased)..!" });
        } else {
            // naya product add karo
            const cartData = await ShoppingCartModel.create({
                applicationUserId: req.body.applicationUserId,
                productId: req.body.productId,
                count: req.body.count || 1,
            });
            if (cartData) res.status(201).send({ message: "Product Added to Cart !!!" });
            else res.status(400).send({ message: "Unable to add to Cart...!" });
        }
    } catch (error) {
        console.log(error?.message);
    }
};

// PLUS (count +1)
export const PlusCart = async (req, res) => {
    try {
        const cart = await ShoppingCartModel.findById(req.body._id);
        if (!cart) return res.status(404).send({ message: "Cart item not found..!" });
        cart.count += 1;
        await cart.save();
        res.status(200).send({ message: "Count Increased..!" });
    } catch (error) {
        console.log(error?.message);
    }
};

// MINUS (count -1, minimum 1 rehega)
export const MinusCart = async (req, res) => {
    try {
        const cart = await ShoppingCartModel.findById(req.body._id);
        if (!cart) return res.status(404).send({ message: "Cart item not found..!" });
        if (cart.count > 1) cart.count -= 1; // minimum 1 rehega (MVC wala same logic)
        await cart.save();
        res.status(200).send({ message: "Count Decreased..!" });
    } catch (error) {
        console.log(error?.message);
    }
};

// DELETE ONE ITEM FROM CART
export const DeleteFromCart = async (req, res) => {
    try {
        const cartData = await ShoppingCartModel.deleteOne({ _id: req.body._id });
        if (cartData) res.status(200).send({ message: "Item Removed from Cart..!" });
        else res.status(400).send({ message: "Unable to remove item..!" });
    } catch (error) {
        console.log(error?.message);
    }
};

// GET ALL CART ITEMS OF A USER
export const GetCartByUser = async (req, res) => {
    try {
        const cartData = await ShoppingCartModel.find({
            applicationUserId: req.params.userId,
        }).populate("productId"); // product ka poora detail aayega (title, price, image etc.)
        res.status(200).send({ cartData });
    } catch (error) {
        console.log(error?.message);
    }
};

// UPDATE isSelected (checkout ke waqt sirf selected items order honge)
export const UpdateCartSelection = async (req, res) => {
    try {
        const cartData = await ShoppingCartModel.findByIdAndUpdate(
            { _id: req.body._id },
            { isSelected: req.body.isSelected }
        );
        if (cartData) res.status(200).send({ message: "Selection Updated..!" });
        else res.status(400).send({ message: "Unable to update selection..!" });
    } catch (error) {
        console.log(error?.message);
    }
};