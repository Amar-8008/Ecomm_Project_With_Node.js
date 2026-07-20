import mongoose from "mongoose";

const ShoppingCartSchema = new mongoose.Schema(
    {
        applicationUserId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "applicationuser",     // kis user ka cart hai
            required: true,
        },
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "product",             // konsa product hai cart mein
            required: true,
        },
        count: {
            type: Number,
            required: true,
            default: 1,                 // minimum 1 product cart mein hoga
        },
        isSelected: {
            type: Boolean,
            default: false,             // checkout ke waqt user sirf selected items order kar sakta hai
        },
    },
    { timestamps: true }
);

const ShoppingCartModel = mongoose.model("shoppingcart", ShoppingCartSchema);

export default ShoppingCartModel;