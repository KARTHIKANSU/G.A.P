require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Transaction = require('./models/Transaction');
const ChatMessage = require('./models/ChatMessage');
const TaxData = require('./models/TaxData');
const connectDB = require('./config/db');
const bcrypt = require('bcryptjs');

async function runSeed() {
  await connectDB();

  try {
    const email = 'karthik@example.com';
    let user = await User.findOne({ email });

    console.log('Seeding data for', email, '...');

    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password', salt);

      user = await User.create({
        email,
        name: 'Karthik',
        password: hashedPassword,
        plan: 'Pro',
        credits: 500,
        creditsUsed: 158
      });
      console.log('User created:', user._id);
    } else {
      console.log('User already exists, clearing old data...');
      await Transaction.deleteMany({ userId: user._id });
      await ChatMessage.deleteMany({ userId: user._id });
      await TaxData.deleteMany({ userId: user._id });
    }

    const userId = user._id;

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

    // Seed chat
    await ChatMessage.insertMany([
      { userId, role: 'ai', content: "Hello! I'm your AI Financial Auditor. I can help you manage expenses, track taxes, and audit your finances. How can I help you today?" },
      { userId, role: 'user', content: 'I uploaded my March bank statement. Can you parse it?' },
      {
        userId, role: 'ai',
        content: "I've parsed your March bank statement. Here's a summary:\n\n**15 transactions found**\n- 💰 Total Income: ₹4,85,000\n- 💸 Total Expenses: ₹1,31,050\n- 📊 Net: +₹3,53,950\n\nI've categorized them into Rent, Travel, Food, Technology, and Salary. 3 transactions are flagged for tax deduction under 80C.",
        parsed: { income: 485000, expenses: 131050, transactions: 15, categories: ['Rent', 'Travel', 'Food', 'Technology', 'Salary'] }
      }
    ]);

    // Seed tax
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

    console.log('✅ Seed complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

runSeed();
