const mongoose = require('mongoose');

const TaxDataSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  section80C: {
    limit: { type: Number, default: 150000 },
    used: { type: Number, default: 0 },
    items: [{ name: String, amount: Number }]
  },
  section80D: {
    limit: { type: Number, default: 25000 },
    used: { type: Number, default: 0 },
    items: [{ name: String, amount: Number }]
  },
  gstSummary: {
    collected: { type: Number, default: 0 },
    paid: { type: Number, default: 0 },
    net: { type: Number, default: 0 }
  },
  tds: {
    deducted: { type: Number, default: 0 },
    deposited: { type: Number, default: 0 },
    pending: { type: Number, default: 0 }
  }
}, { timestamps: true });

module.exports = mongoose.model('TaxData', TaxDataSchema);
