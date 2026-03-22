const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['Rent', 'Income', 'Food', 'Technology', 'Travel', 'Salary', 'Insurance', 'Investment', 'Supplies', 'Other'],
    default: 'Other'
  },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  confidence: { type: Number, min: 0, max: 100, default: 90 },
  tag: { type: String, enum: ['Business', 'Personal'], default: 'Business' },
  taxRelevant: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', TransactionSchema);
