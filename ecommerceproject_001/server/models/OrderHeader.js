import mongoose from "mongoose";

const OrderHeaderSchema = new mongoose.Schema(
    {
        applicationUserId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "applicationuser",     // kis user ne order kiya
            required: true,
        },
        orderDate: {
            type: Date,
            default: Date.now,
        },
        shippingDate: {
            type: Date,
            default: null,
        },
        orderTotal: {
            type: Number,
            default: 0,
        },
        orderStatus: {
            type: String,
            // Pending → Approved → Processing → Shipped → Cancelled / Refunded
            default: "Pending",
        },
        paymentStatus: {
            type: String,
            // Pending → Approved / Rejected / DelayStatusPayment
            default: "Pending",
        },
        paymentDate: {
            type: Date,
            default: null,
        },
        paymentDueDate: {
            type: Date,
            default: null,          // company user ke liye 30 din baad
        },
        trackingNumber: {
            type: String,
            default: "",
        },
        carrier: {
            type: String,
            default: "",
        },
        transactionId: {
            type: String,
            default: null,          // stripe transaction id
        },

        // user info at time of order (copy karte hain user se)
        name: {
            type: String,
            required: true,
        },
        streetAddress: {
            type: String,
            required: true,
        },
        city: {
            type: String,
            required: true,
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
            required: true,
        },
        orderNumber: { 
            type: Number
         },
    },
    { timestamps: true }
);

const OrderHeaderModel = mongoose.model("orderheader", OrderHeaderSchema);

export default OrderHeaderModel;