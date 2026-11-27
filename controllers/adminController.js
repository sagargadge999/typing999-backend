const User = require('../models/User');
const Content = require('../models/Content');
const Payment = require('../models/Payment');
const Config = require('../models/Config');

exports.getStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const payments = await Payment.find({ status: 'success' });
        const totalIncome = payments.reduce((acc, curr) => acc + curr.amount, 0);
        res.json({ totalUsers, totalIncome, totalPayments: payments.length });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getUsers = async (req, res) => {
    try { res.json(await User.find().select('-password')); } 
    catch (error) { res.status(500).json({ message: error.message }); }
};

exports.deleteUser = async (req, res) => {
    try { await User.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); } 
    catch (error) { res.status(500).json({ message: error.message }); }
};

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