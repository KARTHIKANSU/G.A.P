const express = require('express');
const router = express.Router();
const ChatMessage = require('../models/ChatMessage');

// GET /api/chat/messages
router.get('/messages', async (req, res) => {
  try {
    const messages = await ChatMessage.find({ userId: req.userId }).sort({ createdAt: 1 }).limit(100);
    return res.json({ success: true, data: messages });
  } catch (error) {
    console.error('Get chat messages error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/chat/messages
router.post('/messages', async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Message content is required.' });
    }

    // Save user message
    const userMessage = await ChatMessage.create({
      userId: req.userId,
      role: 'user',
      content: content.trim()
    });

    // Generate contextual AI response
    const aiReply = generateAIResponse(content.trim());

    // Save AI message
    const aiMessage = await ChatMessage.create({
      userId: req.userId,
      role: 'ai',
      content: aiReply.content,
      parsed: aiReply.parsed || undefined
    });

    return res.status(201).json({
      success: true,
      data: { userMessage, aiMessage }
    });
  } catch (error) {
    console.error('Post chat message error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// Simple AI response generator (replace with OpenAI/Gemini integration later)
function generateAIResponse(input) {
  const lower = input.toLowerCase();

  if (lower.includes('tax') || lower.includes('80c') || lower.includes('deduction')) {
    return {
      content: "Based on your financial data, here are your tax deduction opportunities:\n\n- **Section 80C**: ₹95,000 used of ₹1,50,000 limit — ₹55,000 remaining capacity\n- **Section 80D**: ₹18,000 used of ₹25,000 limit — consider topping up your health insurance\n- **TDS**: All TDS deposited — no pending liability\n\nWould you like me to prepare your ITR summary?",
    };
  }

  if (lower.includes('gst')) {
    return {
      content: "Here's your GST summary for the current quarter:\n\n- **GST Collected**: ₹86,400\n- **Input Tax Credit**: ₹34,200\n- **Net Payable**: ₹52,200\n\n⚠️ GST return is due on March 20. I recommend filing before the deadline to avoid penalties.",
    };
  }

  if (lower.includes('expense') || lower.includes('spend')) {
    return {
      content: "Here's your expense breakdown for this period:\n\n- **Rent**: ₹45,000\n- **Insurance**: ₹15,000\n- **Technology**: ₹12,500\n- **Investment**: ₹50,000\n- **Food**: ₹3,200\n- **Travel**: ₹850\n\n📊 Business expenses account for 67% of total spending. 8 of 10 expenses are tax-deductible.",
    };
  }

  if (lower.includes('income') || lower.includes('revenue') || lower.includes('earning')) {
    return {
      content: "Your income summary for March 2024:\n\n- **Client Payment (TCS)**: ₹2,50,000\n- **Freelance (Upwork)**: ₹85,000\n- **Salary**: ₹1,50,000\n\n💰 **Total Income**: ₹4,85,000\n\nAll income sources have been categorized and are tax-compliant. Would you like a detailed income report?",
    };
  }

  if (lower.includes('categorize') || lower.includes('category')) {
    return {
      content: "I've analyzed your recent transactions. Here's a summary:\n\n**15 transactions found**\n- 💰 Total Income: ₹4,85,000\n- 💸 Total Expenses: ₹1,31,050\n- 📊 Net: +₹3,53,950\n\nI've categorized them into Rent, Travel, Food, Technology, and Salary. 3 transactions are flagged for tax deduction under 80C.",
      parsed: { income: 485000, expenses: 131050, transactions: 15, categories: ['Rent', 'Travel', 'Food', 'Technology', 'Salary'] }
    };
  }

  // Default response
  return {
    content: "I've analyzed your request. Based on your financial data, here's what I found:\n\n- **Category**: Business Expense\n- **Tax Deductible**: Yes, under Section 80C\n- **Confidence**: 94%\n\nWould you like me to add this to your transaction log or explore more insights?",
  };
}

module.exports = router;
