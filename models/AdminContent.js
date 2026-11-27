const mongoose = require('mongoose');

const adminContentSchema = new mongoose.Schema({
    type: { 
        type: String, 
        enum: ['pyq_sub_exam', 'pyq_question', 'conjunct', 'special_objective'], 
        required: true 
    },
    examId: { type: String }, // e.g., 'eng30'
    subExamId: { type: String }, // e.g., 'eng30_jan2018'
    title: { type: String },
    subTitle: { type: String },
    questionData: { type: Object }, // PYQ Questions data
    mapKey: { type: String }, // Conjunct key
    mapValue: { type: String }, // Conjunct value
    data: { type: Object } // Special objectives data
}, { timestamps: true });

module.exports = mongoose.model('AdminContent', adminContentSchema);