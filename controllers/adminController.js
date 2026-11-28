const User = require('../models/User');
const Content = require('../models/Content');
const Payment = require('../models/Payment');
const Config = require('../models/Config');
const bcrypt = require('bcryptjs');

const emitUpdate = (req, type) => {
    const io = req.app.get('socketio');
    if (io) {
        console.log(`📢 Emitting update signal for: ${type}`);
        io.emit('data_updated', { type: type });
    }
};

// ============================================================
// DASHBOARD & STATS
// ============================================================
exports.getStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const payments = await Payment.find({ status: 'success' });
        const totalIncome = payments.reduce((acc, curr) => acc + curr.amount, 0);
        const totalPassages = await Content.countDocuments({ type: 'passage' });
        const totalLessons = await Content.countDocuments({ type: 'lesson' });
        const totalQuestions = await Content.countDocuments({ type: 'objective' });

        res.json({ totalUsers, totalIncome, totalPayments: payments.length, totalPassages, totalLessons, totalQuestions });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// ============================================================
// USERS
// ============================================================
exports.getUsers = async (req, res) => {
    try { res.json(await User.find().select('-password')); }
    catch (error) { res.status(500).json({ message: error.message }); }
};

exports.createUser = async (req, res) => {
    try {
        const { name, email, password, courses, days, amount } = req.body;
        if (!name || !email || !password) return res.status(400).json({ message: 'Name, email, password required' });
        const exists = await User.findOne({ email });
        if (exists) return res.status(400).json({ message: 'Email already registered' });

        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(password, salt);
        const user = await User.create({ name, email, password: hashed });

        if (courses && Array.isArray(courses) && courses.length > 0) {
            const expiryDate = Date.now() + ((days || 30) * 24 * 60 * 60 * 1000);
            courses.forEach(courseId => { user.courses.set(courseId, expiryDate); });
            await user.save();
            await Payment.create({ userId: user._id, razorpayOrderId: 'ADMIN-' + Date.now(), amount: amount || 0, courses: courses, status: 'success' });
        }
        emitUpdate(req, 'user');
        res.status(201).json({ _id: user._id, name: user.name, email: user.email });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.deleteUser = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        await Payment.deleteMany({ userId: req.params.id });
        emitUpdate(req, 'user');
        res.json({ message: 'User and payments deleted' });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// ✅ FORCE LOGOUT (updated)
exports.forceLogout = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.id, {
            activeSession: null,
            activeDeviceName: null,
            activeDeviceInfo: null,
            lastActive: 0
        }, { new: true });

        if (!user) return res.status(404).json({ message: 'User not found' });

        const io = req.app.get('socketio');
        if (io) {
            io.emit('force_logout', { userId: req.params.id });
            console.log(`🚫 Force logout emitted for: ${user.email}`);
        }

        emitUpdate(req, 'user');
        res.json({
            message: 'User force logged out',
            user: { name: user.name, email: user.email }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ✅ ACTIVE SESSIONS (updated)
exports.getActiveSessions = async (req, res) => {
    try {
        const fiveMinsAgo = Date.now() - (5 * 60 * 1000);
        const users = await User.find({ lastActive: { $gte: fiveMinsAgo } })
            .select('name email lastActive activeSession activeDeviceName activeDeviceInfo');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ============================================================
// SUBSCRIPTIONS
// ============================================================
exports.getAllSubscriptions = async (req, res) => {
    try {
        const users = await User.find({ 'courses.0': { $exists: true } }).select('name email courses');
        const result = {};
        users.forEach(u => { result[u._id] = { name: u.name, email: u.email, courses: u.courses || {} }; });
        res.json(result);
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.manualUserAccess = async (req, res) => {
    try {
        const { id } = req.params;
        const { courses, days, amount } = req.body;
        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const expiryDate = Date.now() + ((days || 30) * 24 * 60 * 60 * 1000);
        if (courses && Array.isArray(courses) && courses.length > 0) {
            courses.forEach(courseId => { user.courses.set(courseId, expiryDate); });
            await user.save();
            await Payment.create({ userId: id, razorpayOrderId: 'ADMIN-' + Date.now(), amount: amount || 0, courses: courses, status: 'success' });
        }
        emitUpdate(req, 'subscription');
        res.json({ message: 'Access granted successfully!', courses: user.courses });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.clearUserAccess = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        user.courses = {};
        await user.save();
        emitUpdate(req, 'subscription');
        res.json({ message: 'All courses removed' });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// ============================================================
// CONTENT
// ============================================================
exports.getContent = async (req, res) => {
    try {
        const { type, language, speed } = req.query;
        const query = {};
        if (type) query.type = type;
        if (language) query.language = language;
        if (speed) query.speed = speed;
        res.json(await Content.find(query));
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.addContent = async (req, res) => {
    try {
        const content = await Content.create(req.body);
        emitUpdate(req, 'content');
        res.status(201).json(content);
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.updateContent = async (req, res) => {
    try {
        const updated = await Content.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updated) return res.status(404).json({ message: 'Content not found' });
        emitUpdate(req, 'content');
        res.json(updated);
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.deleteContent = async (req, res) => {
    try {
        await Content.findByIdAndDelete(req.params.id);
        emitUpdate(req, 'content');
        res.json({ message: 'Deleted' });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// ============================================================
// CONFIG
// ============================================================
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
        if (config) {
            if (key === 'promotions') {
                config.value = { ...config.value, ...value };
                config.markModified('value');
            } else {
                config.value = value;
            }
            await config.save();
        } else {
            config = await Config.create({ key, value });
        }
        emitUpdate(req, 'config');
        res.json(config.value);
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// ============================================================
// PAYMENTS
// ============================================================
exports.getPaymentRequests = async (req, res) => {
    try {
        const payments = await Payment.find().sort({ createdAt: -1 });
        const result = {};
        payments.forEach(p => { result[p._id] = p; });
        res.json(result);
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.deletePayment = async (req, res) => {
    try {
        await Payment.findByIdAndDelete(req.params.id);
        emitUpdate(req, 'payment');
        res.json({ message: 'Payment deleted' });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

// ============================================================
// PYQ / CONJUNCTS / SPECIAL OBJECTIVES
// ============================================================
exports.getPyqSubExams = async (req, res) => { try { const c = await Config.findOne({ key: 'pyq_sub_exams' }); res.json(c ? c.value : {}); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.savePyqSubExams = async (req, res) => { try { let c = await Config.findOne({ key: 'pyq_sub_exams' }); if (c) { c.value = req.body.value; await c.save(); } else { c = await Config.create({ key: 'pyq_sub_exams', value: req.body.value }); } emitUpdate(req, 'content'); res.json(c.value); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.getPyqQuestions = async (req, res) => { try { const c = await Config.findOne({ key: 'pyq_questions' }); res.json(c ? c.value : {}); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.savePyqQuestions = async (req, res) => { try { let c = await Config.findOne({ key: 'pyq_questions' }); if (c) { c.value = req.body.value; await c.save(); } else { c = await Config.create({ key: 'pyq_questions', value: req.body.value }); } emitUpdate(req, 'content'); res.json(c.value); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.getConjuncts = async (req, res) => { try { const c = await Config.findOne({ key: 'marathi_conjuncts' }); res.json(c ? c.value : {}); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.saveConjuncts = async (req, res) => { try { let c = await Config.findOne({ key: 'marathi_conjuncts' }); if (c) { c.value = req.body.value; await c.save(); } else { c = await Config.create({ key: 'marathi_conjuncts', value: req.body.value }); } emitUpdate(req, 'config'); res.json(c.value); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.getSpecialObjectives = async (req, res) => { try { const c = await Config.findOne({ key: 'special_objectives' }); res.json(c ? c.value : {}); } catch (e) { res.status(500).json({ message: e.message }); } };
exports.saveSpecialObjectives = async (req, res) => { try { let c = await Config.findOne({ key: 'special_objectives' }); if (c) { c.value = req.body.value; await c.save(); } else { c = await Config.create({ key: 'special_objectives', value: req.body.value }); } emitUpdate(req, 'config'); res.json(c.value); } catch (e) { res.status(500).json({ message: e.message }); } };