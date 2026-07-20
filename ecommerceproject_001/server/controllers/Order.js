    import OrderHeaderModel from "../models/orderHeader.js";
    import OrderDetailModel from "../models/orderDetail.js";
    import ShoppingCartModel from "../models/shoppingCart.js";
    import ApplicationUserModel from "../models/applicationUser.js";
    import Stripe from "stripe";



    const getPriceBasedOnQuantity = (quantity, price, price50, price100) => {
        if (quantity < 50) return price;
        else if (quantity < 100) return price50;
        return price100;
    };

    export const PlaceOrder = async (req, res) => {
        try {
            const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
            const { applicationUserId, name, streetAddress, city, state, postalCode, phoneNumber } = req.body;

            const selectedCart = await ShoppingCartModel.find({
                applicationUserId: applicationUserId
            }).populate("productId");

            if (!selectedCart || selectedCart.length === 0)
                return res.status(400).send({ message: "Cart is empty!" });

            let orderTotal = 0;
            selectedCart.forEach((item) => {
                const price = getPriceBasedOnQuantity(
                    item.count,
                    item.productId.price,
                    item.productId.price50,
                    item.productId.price100
                );
                orderTotal += price * item.count;
            });
            // Sequential order number
            const lastOrder = await OrderHeaderModel.findOne().sort({ orderNumber: -1 });
            const newOrderNumber = lastOrder?.orderNumber ? lastOrder.orderNumber + 1 : 1;
            const orderHeader = await OrderHeaderModel.create({
                applicationUserId,
                orderNumber: newOrderNumber,
                orderTotal,
                orderStatus: "Pending",
                paymentStatus: "Pending",
                orderDate: new Date(),
                name,
                streetAddress,
                city,
                state: state || "",
                postalCode: postalCode || "",
                phoneNumber,
            });

            const orderDetails = selectedCart.map((item) => {
                const price = getPriceBasedOnQuantity(
                    item.count,
                    item.productId.price,
                    item.productId.price50,
                    item.productId.price100
                );
                return {
                    orderHeaderId: orderHeader._id,
                    productId: item.productId._id,
                    count: item.count,
                    price,
                };
            });

            await OrderDetailModel.insertMany(orderDetails);

            // Stripe Payment Intent
            const paymentIntent = await stripe.paymentIntents.create({
                amount: orderTotal * 100,
                currency: "usd",
                metadata: { orderId: orderHeader._id.toString() }
            });

            await ShoppingCartModel.deleteMany({ applicationUserId: applicationUserId });

            res.status(201).send({
                message: "Order Created!",
                orderId: orderHeader._id,
                clientSecret: paymentIntent.client_secret,
                publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
                orderTotal
            });

        } catch (error) {
            console.log(error?.message);
            res.status(500).send({ message: error.message });
        }
    };

    export const UpdateOrderStatus = async (req, res) => {
        try {
            const updateData = {};
            if (req.body.orderStatus) updateData.orderStatus = req.body.orderStatus;
            if (req.body.paymentStatus) updateData.paymentStatus = req.body.paymentStatus;
            if (req.body.trackingNumber) updateData.trackingNumber = req.body.trackingNumber;
            if (req.body.carrier) updateData.carrier = req.body.carrier;
            if (req.body.shippingDate) updateData.shippingDate = req.body.shippingDate;
            if (req.body.transactionId) updateData.transactionId = req.body.transactionId;

            const orderData = await OrderHeaderModel.findByIdAndUpdate({ _id: req.body._id }, updateData);
            if (orderData) res.status(200).send({ message: "Order Status Updated...!" });
            else res.status(400).send({ message: "Unable to Update Order...!" });
        } catch (error) {
            console.log(error?.message);
        }
    };

    export const GetAllOrders = async (req, res) => {
        try {
            const orders = await OrderHeaderModel.find().populate("applicationUserId", "-password");
            res.status(200).send({ orders });
        } catch (error) {
            console.log(error?.message);
        }
    };

    export const GetOrdersByUser = async (req, res) => {
        try {
            const orders = await OrderHeaderModel.find({
                applicationUserId: req.params.userId,
            }).sort({ createdAt: -1 });
            res.status(200).send({ orders });
        } catch (error) {
            console.log(error?.message);
        }
    };

    export const GetOrderDetails = async (req, res) => {
        try {
            const orderHeader = await OrderHeaderModel.findById(req.params.orderId)
                .populate("applicationUserId", "-password");
            const orderDetails = await OrderDetailModel.find({
                orderHeaderId: req.params.orderId,
            }).populate("productId");
            if (!orderHeader) return res.status(404).send({ message: "Order not found..!" });
            res.status(200).send({ orderHeader, orderDetails });
        } catch (error) {
            console.log(error?.message);
        }
    };

    export const OrderConfirmation = async (req, res) => {
    try {
        const orderHeader = await OrderHeaderModel.findById(req.params.orderId)
            .populate("applicationUserId", "-password");
        const orderDetails = await OrderDetailModel.find({
            orderHeaderId: req.params.orderId
        }).populate("productId");

        if (!orderHeader) return res.status(404).send("Order not found");

        // ── EMAIL ──
        try {
            const nodemailer = await import("nodemailer");
            const transporter = nodemailer.default.createTransport({
                service: "gmail",
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                }
            });

            let tableRows = "";
            orderDetails.forEach(item => {
                tableRows += `<tr>
                    <td>${item.productId.title}</td>
                    <td>$${item.price}</td>
                    <td>${item.count}</td>
                    <td>$${item.price * item.count}</td>
                </tr>`;
            });

            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: orderHeader.applicationUserId.email,
                subject: `Book Haven - Order Confirmation #${orderHeader.orderNumber}`,
                html: `
                <div style="font-family:sans-serif;padding:20px;border:1px solid #eee;">
                    <h2>Order #${orderHeader._id}</h2>
                    <p>Customer: <strong>${orderHeader.name}</strong></p>
                    <table border="1" cellpadding="10" style="border-collapse:collapse;width:100%;">
                        <tr style="background:#f2f2f2;">
                            <th>Product</th><th>Price</th><th>Qty</th><th>Total</th>
                        </tr>
                        ${tableRows}
                    </table>
                    <h3 style="text-align:right;">Grand Total: $${orderHeader.orderTotal}</h3>
                    <hr>
<p style="text-align:center;color:gray;">
    Thank you for shopping with <strong>Book Haven</strong>.
</p>
                </div>`
            });
        } catch (e) {console.log("❌ Email error:");
    console.log(e); }

        // ── SMS + CALL (Twilio) ──
        try {
            const twilio = await import("twilio");
            const client = twilio.default(
                process.env.TWILIO_ACCOUNT_SID,
                process.env.TWILIO_AUTH_TOKEN
            );

           let smsBody = `Order #${orderHeader._id} Confirmed!\n`;
smsBody += `Customer: ${orderHeader.name}\n`;
smsBody += `---- Details ----\n`;

orderDetails.forEach(item => {
    smsBody += `- ${item.productId.title} x ${item.count}\n`;
});

smsBody += `Total: $${orderHeader.orderTotal}\nThanks!`;

// Add +91 if not already present
if (!orderHeader.phoneNumber.startsWith("+91")) {
    orderHeader.phoneNumber = "+91" + orderHeader.phoneNumber;
}

// SMS
await client.messages.create({
    body: smsBody,
    from: process.env.TWILIO_PHONE,
    to: orderHeader.phoneNumber
});
            // Voice Call
            await client.calls.create({
                twiml: `<Response>
                    <Say voice="Polly.Aditi">
                        Hello ${orderHeader.name}, aapka order confirm ho gaya hai.
                        Total amount hai ${orderHeader.orderTotal} dollar.
                        Shukriya!
                    </Say>
                </Response>`,
                from: process.env.TWILIO_PHONE,
                to: orderHeader.phoneNumber
            });
        } catch (e) { console.log("Twilio error:", e.message); }

        // ── VIEW RENDER ──
        res.render("orderConfirmation", {
            title: "Order Confirmed",
            orderId: orderHeader.orderNumber
        });

    } catch (error) {
        console.log(error.message);
        res.status(500).send({ message: error.message });
    }
};