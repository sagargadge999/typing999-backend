const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const User = require('../models/User');

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// 1. Create Order
const createOrder = async (req, res) => {
    try {
        const { amount, courses } = req.body;
        const options = {
            amount: amount * 100, // convert to paise
            currency: "INR",
            receipt: "receipt_" + Date.now(),
        };

        const order = await razorpay.orders.create(options);
        
        await Payment.create({
            userId: req.user._id,
            razorpayOrderId: order.id,
            amount: amount,
            courses: courses,
            status: 'pending'
        });

        // ✅ FIX: Backend se frontend ko Key ID bhejo (Secret kabhi mat bhejo)
        res.json({
            id: order.id,
            amount: order.amount,
            currency: order.currency,
            key_id: process.env.RAZORPAY_KEY_ID // Public key
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Verify Payment
const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        if (expectedSignature === razorpay_signature) {
            const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });
            payment.razorpayPaymentId = razorpay_payment_id;
            payment.status = 'success';
            await payment.save();

            const user = await User.findById(payment.userId);
            const expiry = Date.now() + (30 * 24 * 60 * 60 * 1000); // 30 days
            payment.courses.forEach(courseId => {
                user.courses.set(courseId, expiry);
            });
            await user.save();

            res.json({ message: 'Payment verified and access granted', success: true });
        } else {
            await Payment.findOneAndUpdate({ razorpayOrderId: razorpay_order_id }, { status: 'failed' });
            res.status(400).json({ message: 'Invalid signature', success: false });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createOrder, verifyPayment };