const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const ChatMessage = require('../models/ChatMessage');
const TaxData = require('../models/TaxData');
const Transaction = require('../models/Transaction');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// POST /api/auth/google
router.post('/google', async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ success: false, message: 'Google credential missing.' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const { email, name, picture } = payload;

    let user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      user = await User.create({
        email: email.toLowerCase(),
        name: name || email.split('@')[0],
      });
      // Seed initial data for new users
      await seedUserData(user._id);
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });

    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        credits: user.credits,
        creditsUsed: user.creditsUsed,
        isSubscribed: user.isSubscribed
      }
    });
  } catch (error) {
    console.error('Google auth error:', error);
    return res.status(500).json({ success: false, message: 'Server error during Google auth.' });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already in use.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      email: email.toLowerCase(),
      name: name || email.split('@')[0],
      password: hashedPassword
    });

    // Seed initial data for new users
    await seedUserData(user._id);

    // Sign JWT
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });

    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        credits: user.credits,
        creditsUsed: user.creditsUsed
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    // Sign JWT
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });

    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan,
        credits: user.credits,
        creditsUsed: user.creditsUsed
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});


// Seed initial data for brand new users
async function seedUserData(userId) {
  try {
    // Seed transactions
    const transactions = [
      { userId, date: '2024-03-15', description: 'Office Rent - WeWork', category: 'Rent', amount: -45000, type: 'expense', confidence: 98, tag: 'Business', taxRelevant: true },
      { userId, date: '2024-03-14', description: 'Client Payment - TCS', category: 'Income', amount: 250000, type: 'income', confidence: 99, tag: 'Business', taxRelevant: true },
      { userId, date: '2024-03-13', description: 'Swiggy - Team Lunch', category: 'Food', amount: -3200, type: 'expense', confidence: 85, tag: 'Business', taxRelevant: false },
      { userId, date: '2024-03-12', description: 'AWS Cloud Services', category: 'Technology', amount: -12500, type: 'expense', confidence: 95, tag: 'Business', taxRelevant: true },
      { userId, date: '2024-03-11', description: 'Freelance Payment - Upwork', category: 'Income', amount: 85000, type: 'income', confidence: 92, tag: 'Business', taxRelevant: true },
      { userId, date: '2024-03-10', description: 'Uber - Client Meeting', category: 'Travel', amount: -850, type: 'expense', confidence: 78, tag: 'Business', taxRelevant: true },
      { userId, date: '2024-03-09', description: 'Salary - March', category: 'Salary', amount: 150000, type: 'income', confidence: 99, tag: 'Personal', taxRelevant: true },
      { userId, date: '2024-03-08', description: 'LIC Premium', category: 'Insurance', amount: -15000, type: 'expense', confidence: 97, tag: 'Personal', taxRelevant: true },
      { userId, date: '2024-03-07', description: 'Zerodha - Stock Purchase', category: 'Investment', amount: -50000, type: 'expense', confidence: 96, tag: 'Personal', taxRelevant: true },
      { userId, date: '2024-03-06', description: 'Amazon - Office Supplies', category: 'Supplies', amount: -4500, type: 'expense', confidence: 88, tag: 'Business', taxRelevant: false },
    ];
    await Transaction.insertMany(transactions);

    // Seed chat messages
    await ChatMessage.insertMany([
      { userId, role: 'ai', content: "Hello! I'm your AI Financial Auditor. I can help you manage expenses, track taxes, and audit your finances. How can I help you today?" },
      { userId, role: 'user', content: 'I uploaded my March bank statement. Can you parse it?' },
      {
        userId, role: 'ai',
        content: "I've parsed your March bank statement. Here's a summary:\n\n**15 transactions found**\n- 💰 Total Income: ₹4,85,000\n- 💸 Total Expenses: ₹1,31,050\n- 📊 Net: +₹3,53,950\n\nI've categorized them into Rent, Travel, Food, Technology, and Salary. 3 transactions are flagged for tax deduction under 80C.",
        parsed: { income: 485000, expenses: 131050, transactions: 15, categories: ['Rent', 'Travel', 'Food', 'Technology', 'Salary'] }
      }
    ]);

    // Seed tax data
    await TaxData.create({
      userId,
      section80C: {
        limit: 150000, used: 95000,
        items: [
          { name: 'LIC Premium', amount: 15000 },
          { name: 'PPF Contribution', amount: 50000 },
          { name: 'ELSS Mutual Fund', amount: 30000 }
        ]
      },
      section80D: {
        limit: 25000, used: 18000,
        items: [
          { name: 'Health Insurance - Self', amount: 12000 },
          { name: 'Health Insurance - Parents', amount: 6000 }
        ]
      },
      gstSummary: { collected: 86400, paid: 34200, net: 52200 },
      tds: { deducted: 48500, deposited: 48500, pending: 0 }
    });

    console.log(`✅ Seeded initial data for new user.`);
  } catch (err) {
    console.error('Seed error:', err.message);
  }
}

module.exports = router;
