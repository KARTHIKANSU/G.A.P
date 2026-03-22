const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');

// GET /api/transactions
router.get('/', async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.userId }).sort({ date: -1 });
    return res.json({ success: true, data: transactions });
  } catch (error) {
    console.error('Get transactions error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/transactions
router.post('/', async (req, res) => {
  try {
    const { date, description, category, amount, type, confidence, tag, taxRelevant } = req.body;

    if (!date || !description || amount === undefined || !type) {
      return res.status(400).json({ success: false, message: 'date, description, amount, and type are required.' });
    }

    const transaction = await Transaction.create({
      userId: req.userId,
      date, description, category: category || 'Other',
      amount, type, confidence: confidence || 90,
      tag: tag || 'Business', taxRelevant: taxRelevant || false
    });

    return res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    console.error('Create transaction error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }
    return res.json({ success: true, message: 'Transaction deleted.' });
  } catch (error) {
    console.error('Delete transaction error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
