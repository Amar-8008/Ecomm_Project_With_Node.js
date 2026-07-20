import mongoose from "mongoose";

const OrderDetailSchema = new mongoose.Schema(
    {
        orderHeaderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "orderheader",     // kis order ka part hai yeh detail
            required: true,
        },
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "product",         // konsa product buy kiya
            required: true,
        },
        count: {
            type: Number,
            required: true,
        },
        price: {
            type: Number,
            required: true,         // price at time of order (3-tier price se decide hoti hai)
        },
    },
    { timestamps: true }
);

const OrderDetailModel = mongoose.model("orderdetail", OrderDetailSchema);

export default OrderDetailModel;