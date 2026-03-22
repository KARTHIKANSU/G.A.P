const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET /api/settings
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-otp -otpExpires -__v');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.json({ success: true, data: user });
  } catch (error) {
    console.error('Get settings error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/settings
router.put('/', async (req, res) => {
  try {
    const { name, phone, pan, gstin, businessType, notifications } = req.body;

    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (phone !== undefined) updateFields.phone = phone;
    if (pan !== undefined) updateFields.pan = pan.toUpperCase();
    if (gstin !== undefined) updateFields.gstin = gstin.toUpperCase();
    if (businessType !== undefined) updateFields.businessType = businessType;
    if (notifications !== undefined) updateFields.notifications = notifications;

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).select('-otp -otpExpires -__v');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.json({ success: true, data: user, message: 'Settings saved successfully.' });
  } catch (error) {
    console.error('Update settings error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
