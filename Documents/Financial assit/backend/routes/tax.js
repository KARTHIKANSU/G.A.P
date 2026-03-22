const express = require('express');
const router = express.Router();
const TaxData = require('../models/TaxData');

// GET /api/tax
router.get('/', async (req, res) => {
  try {
    let taxData = await TaxData.findOne({ userId: req.userId });

    if (!taxData) {
      // Create default tax data if not found
      taxData = await TaxData.create({
        userId: req.userId,
        section80C: {
          limit: 150000, used: 0,
          items: []
        },
        section80D: {
          limit: 25000, used: 0,
          items: []
        },
        gstSummary: { collected: 0, paid: 0, net: 0 },
        tds: { deducted: 0, deposited: 0, pending: 0 }
      });
    }

    return res.json({ success: true, data: taxData });
  } catch (error) {
    console.error('Get tax data error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
