const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, default: '' },
  pan: { type: String, default: '', uppercase: true },
  gstin: { type: String, default: '', uppercase: true },
  businessType: {
    type: String,
    enum: ['freelancer', 'sole_proprietor', 'partnership', 'pvt_ltd'],
    default: 'freelancer'
  },
  plan: { type: String, enum: ['Free', 'Pro', 'Business'], default: 'Pro' },
  credits: { type: Number, default: 500 },
  creditsUsed: { type: Number, default: 158 },
  notifications: {
    taxReminders: { type: Boolean, default: true },
    gstAlerts: { type: Boolean, default: true },
    txnSummaries: { type: Boolean, default: true },
    aiDigest: { type: Boolean, default: false }
  },
  password: { type: String, required: false },
  isSubscribed: { type: Boolean, default: false },
  paymentSessionId: { type: String },
  orderId: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
