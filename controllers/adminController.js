const User = require('../models/User');
const Content = require('../models/Content');
const Payment = require('../models/Payment');
const Config = require('../models/Config');
const AdminContent = require('../models/AdminContent'); // Naya model import kiya

// ================= 1. DASHBOARD & STATS =================
exports.getStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const payments = await Payment.find({ status: 'success' });
        const totalIncome = payments.reduce((acc, curr) => acc + curr.amount, 0);
        
        // Active sessions (Last 5 mins)
        const fiveMinsAgo = Date.now() - (5 * 60 * 1000);
        const activeUsers = await User.countDocuments({ lastActive: { $gte: fiveMinsAgo } });

        res.json({ totalUsers, totalIncome, totalPayments: payments.length, activeUsers });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// ================= 2. USERS & SESSIONS =================
exports.getUsers = async (req, res) => {
    try { res.json(await User.find().select('-password')); } 
    catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getActiveSessions = async (req, res) => {
    try {
        // Sirf un users ko laao jo last 5 minute me active the
        const fiveMinsAgo = Date.now() - (5 * 60 * 1000);
        const activeUsers = await User.find({ lastActive: { $gte: fiveMinsAgo } }).select('name email lastActive activeSession');
        res.json(activeUsers);
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.forceLogout = async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.params.id, { activeSession: null, lastActive: 0 });
        res.json({ message: 'User logged out successfully' });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.deleteUser = async (req, res) => {
    try { await User.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); } 
    catch (error) { res.status(500).json({ message: error.message }); }
};

// ================= 3. CONTENT (Passages, Lessons, Objectives) =================
exports.getContent = async (req, res) => {
    try {
        const { type, language } = req.query;
        const query = {};
        if (type) query.type = type;
        if (language) query.language = language;
        res.json(await Content.find(query));
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.addContent = async (req, res) => {
    try { res.status(201).json(await Content.create(req.body)); } 
    catch (error) { res.status(500).json({ message: error.message }); }
};

exports.deleteContent = async (req, res) => {
    try { await Content.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); } 
    catch (error) { res.status(500).json({ message: error.message }); }
};

// ================= 4. CONFIG (Social, Razorpay, etc) =================
exports.getConfig = async (req, res) => {
    try {
        const config = await Config.findOne({ key: req.params.key });
        res.json(config ? config.value : {});
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.saveConfig = async (req, res) => {
    try {
        const { key } = req.params;
        const { value } = req.body;
        let config = await Config.findOne({ key });
        if (config) { config.value = value; await config.save(); } 
        else { config = await Config.create({ key, value }); }
        res.json(config.value);
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// ================= 5. PYQ & CONJUNCTS (New AdminContent) =================
exports.getAdminContentByType = async (req, res) => {
    try {
        const { type } = req.params;
        res.json(await AdminContent.find({ type }));
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.addAdminContent = async (req, res) => {
    try {
        res.status(201).json(await AdminContent.create(req.body));
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.deleteAdminContent = async (req, res) => {
    try {
        await AdminContent.findByIdAndDelete(req.params.id);
        res.json({ message: 'Deleted' });
    } catch (error) { res.status(500).json({ message: error.message }); }
};