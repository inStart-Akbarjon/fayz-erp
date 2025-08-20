const mongoose = require('mongoose');

const employeeDebtSchema = new mongoose.Schema({
    employeeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true
    },
    amountTJS: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        trim: true
    },
    isPaid: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('EmployeeDebt', employeeDebtSchema);
