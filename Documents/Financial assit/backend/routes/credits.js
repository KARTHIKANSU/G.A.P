const express = require('express');
const router = express.Router();
const User = require('../models/User');

const pricingPlans = [
  { name: 'Free', price: 0, credits: 50, features: ['50 AI credits/month', 'Basic transaction parsing', 'Up to 100 transactions', 'Email support'] },
  { name: 'Pro', price: 999, credits: 500, features: ['500 AI credits/month', 'Advanced categorization', 'Unlimited transactions', 'Tax report generation', 'GST filing assistant', 'Priority support'], popular: true },
  { name: 'Business', price: 2999, credits: 2000, features: ['2000 AI credits/month', 'Multi-business support', 'Team collaboration', 'API access', 'Custom categories', 'Dedicated account manager'] },
];

// GET /api/credits
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('plan credits creditsUsed');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const creditsTotal = user.credits;
    const creditsUsed = user.creditsUsed;
    const creditsRemaining = creditsTotal - creditsUsed;
    const usagePct = creditsTotal > 0 ? (creditsUsed / creditsTotal) * 100 : 0;

    // Calculate reset date (next month 1st)
    const now = new Date();
    const nextReset = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const daysUntilReset = Math.ceil((nextReset - now) / (1000 * 60 * 60 * 24));

    return res.json({
      success: true,
      data: {
        plan: user.plan,
        creditsTotal,
        creditsUsed,
        creditsRemaining,
        usagePct: Math.round(usagePct * 10) / 10,
        daysUntilReset,
        pricingPlans
      }
    });
  } catch (error) {
    console.error('Get credits error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
