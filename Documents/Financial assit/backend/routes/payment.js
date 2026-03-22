const express = require('express');
const router = express.Router();
const axios = require('axios');
const auth = require('../middleware/auth');
const crypto = require('crypto');
const User = require('../models/User');

router.post('/create-order', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const orderId = `order_${crypto.randomBytes(12).toString('hex')}`;
    
    // Call Cashfree API
    const cashfreeUrl = process.env.CASHFREE_ENVIRONMENT === 'PRODUCTION' 
      ? 'https://api.cashfree.com/pg/orders' 
      : 'https://sandbox.cashfree.com/pg/orders';

    const payload = {
      order_amount: 2000,
      order_currency: "INR",
      order_id: orderId,
      customer_details: {
        customer_id: user._id.toString(),
        customer_name: user.name || "Customer",
        customer_email: user.email,
        customer_phone: user.phone || "9999999999"
      },
      order_meta: {
        return_url: `${process.env.FRONTEND_URL}/checkout?order_id={order_id}`
      }
    };

    const response = await axios.post(cashfreeUrl, payload, {
      headers: {
        'x-client-id': process.env.CASHFREE_APP_ID,
        'x-client-secret': process.env.CASHFREE_SECRET_KEY,
        'x-api-version': '2023-08-01',
        'Content-Type': 'application/json'
      }
    });

    user.orderId = orderId;
    user.paymentSessionId = response.data.payment_session_id;
    await user.save();

    return res.json({ 
      success: true, 
      paymentSessionId: response.data.payment_session_id,
      orderId 
    });

  } catch (error) {
    console.error('Error creating cashfree order:', error?.response?.data || error.message);
    res.status(500).json({ success: false, message: 'Failed to create payment order' });
  }
});

router.post('/verify', auth, async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required' });
    }

    const cashfreeUrl = process.env.CASHFREE_ENVIRONMENT === 'PRODUCTION' 
      ? `https://api.cashfree.com/pg/orders/${orderId}` 
      : `https://sandbox.cashfree.com/pg/orders/${orderId}`;
      
    const response = await axios.get(cashfreeUrl, {
      headers: {
        'x-client-id': process.env.CASHFREE_APP_ID,
        'x-client-secret': process.env.CASHFREE_SECRET_KEY,
        'x-api-version': '2023-08-01'
      }
    });

    const orderStatus = response.data.order_status;

    if (orderStatus === 'PAID') {
      const user = await User.findById(req.userId);
      user.isSubscribed = true;
      await user.save();
      
      return res.json({ success: true, isSubscribed: true });
    } else {
      return res.json({ success: false, status: orderStatus, message: 'Payment not successful yet' });
    }

  } catch (error) {
    console.error('Error verifying cashfree order:', error?.response?.data || error.message);
    res.status(500).json({ success: false, message: 'Failed to verify payment' });
  }
});

module.exports = router;
