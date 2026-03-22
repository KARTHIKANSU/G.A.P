const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');

// GET /api/dashboard
router.get('/', async (req, res) => {
  try {
    const userId = req.userId;
    const transactions = await Transaction.find({ userId });

    // Calculate KPIs
    let totalIncome = 0;
    let totalExpenses = 0;
    transactions.forEach(t => {
      if (t.amount > 0) totalIncome += t.amount;
      else totalExpenses += Math.abs(t.amount);
    });
    const netProfit = totalIncome - totalExpenses;
    const taxLiability = Math.round(netProfit * 0.3 * 0.5); // simplified estimate

    // Monthly data (last 6 months from transactions)
    const monthlyMap = {};
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    transactions.forEach(t => {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!monthlyMap[key]) {
        monthlyMap[key] = { month: monthNames[d.getMonth()], income: 0, expenses: 0, _sort: d.getTime() };
      }
      if (t.amount > 0) monthlyMap[key].income += t.amount;
      else monthlyMap[key].expenses += Math.abs(t.amount);
    });

    // Fill with hardcoded months if less than 6 months of data
    const defaultMonthly = [
      { month: 'Oct', income: 380000, expenses: 220000 },
      { month: 'Nov', income: 420000, expenses: 195000 },
      { month: 'Dec', income: 510000, expenses: 280000 },
      { month: 'Jan', income: 390000, expenses: 210000 },
      { month: 'Feb', income: 450000, expenses: 240000 },
      { month: 'Mar', income: totalIncome, expenses: totalExpenses },
    ];

    const monthlyData = Object.values(monthlyMap).sort((a, b) => a._sort - b._sort);
    const finalMonthly = monthlyData.length >= 2 ? monthlyData.map(({ _sort, ...m }) => m) : defaultMonthly;

    // Expense breakdown by category
    const categoryMap = {};
    const categoryColors = {
      Rent: 'hsl(217, 91%, 50%)',
      Technology: 'hsl(262, 83%, 58%)',
      Travel: 'hsl(38, 92%, 50%)',
      Food: 'hsl(142, 71%, 45%)',
      Insurance: 'hsl(0, 72%, 51%)',
      Supplies: 'hsl(215, 16%, 47%)',
      Investment: 'hsl(280, 65%, 60%)',
      Other: 'hsl(200, 50%, 50%)'
    };
    transactions.filter(t => t.amount < 0).forEach(t => {
      if (!categoryMap[t.category]) categoryMap[t.category] = 0;
      categoryMap[t.category] += Math.abs(t.amount);
    });
    const expenseBreakdown = Object.entries(categoryMap).map(([name, value]) => ({
      name, value, color: categoryColors[name] || 'hsl(200, 50%, 50%)'
    }));

    // Recent insights
    const insights = [];
    const taxTxns = transactions.filter(t => t.taxRelevant && t.amount < 0);
    if (taxTxns.length > 0) {
      const savings = taxTxns.reduce((sum, t) => sum + Math.abs(t.amount), 0);
      insights.push({ text: `${taxTxns.length} transactions flagged for 80C deduction — ₹${savings.toLocaleString('en-IN')} potential savings`, type: 'info' });
    }
    insights.push({ text: 'GST return due on March 20 — ₹52,200 net payable', type: 'warning' });
    const highValueExpense = transactions.filter(t => t.amount < -40000);
    if (highValueExpense.length > 0) {
      insights.push({ text: `Unusual expense detected: ₹${Math.abs(highValueExpense[0].amount).toLocaleString('en-IN')} ${highValueExpense[0].description}`, type: 'alert' });
    }

    return res.json({
      success: true,
      data: {
        kpis: {
          totalIncome,
          totalExpenses,
          netProfit,
          taxLiability
        },
        monthlyData: finalMonthly,
        expenseBreakdown,
        recentInsights: insights.slice(0, 3)
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
