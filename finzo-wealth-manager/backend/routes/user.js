const express = require('express');
const router = express.Router();
const { verifySupabaseToken, supabase } = require('../middleware/auth');

// Apply JWT verification middleware to all /api/user routes
router.use(verifySupabaseToken);

/**
 * GET /api/user/profile
 * Retrieves profile & financial state for the authenticated user
 */
router.get('/profile', async (req, res) => {
  try {
    const userId = req.user.id;
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching profile:', error);
      return res.status(500).json({ error: 'Failed to fetch user profile' });
    }

    // If profile doesn't exist yet, return user metadata
    if (!profile) {
      return res.json({
        id: userId,
        email: req.user.email,
        name: req.user.user_metadata?.full_name || req.user.user_metadata?.name || req.user.email.split('@')[0],
        status: 'Ready to track',
        currency: '₹',
        financial_data: {}
      });
    }

    return res.json(profile);
  } catch (err) {
    console.error('GET Profile Error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

/**
 * POST /api/user/profile
 * Updates user profile details (name, status, currency)
 */
router.post('/profile', async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, status, currency } = req.body;

    const updates = {
      id: userId,
      email: req.user.email,
      name: name || req.user.email.split('@')[0],
      status: status || 'Ready to track',
      currency: currency || '₹',
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('profiles')
      .upsert(updates)
      .select()
      .single();

    if (error) {
      console.error('Error updating profile:', error);
      return res.status(500).json({ error: 'Failed to update profile' });
    }

    return res.json({ message: 'Profile updated successfully', profile: data });
  } catch (err) {
    console.error('POST Profile Error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

/**
 * POST /api/user/data
 * Saves full financial state (transactions, budgets, savings, investments)
 */
router.post('/data', async (req, res) => {
  try {
    const userId = req.user.id;
    const { financialData } = req.body;

    if (!financialData) {
      return res.status(400).json({ error: 'financialData object is required' });
    }

    const { data, error } = await supabase
      .from('profiles')
      .update({
        financial_data: financialData,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select('id, updated_at')
      .single();

    if (error) {
      console.error('Error saving financial data:', error);
      return res.status(500).json({ error: 'Failed to save financial data' });
    }

    return res.json({ message: 'Financial data saved successfully', data });
  } catch (err) {
    console.error('POST Data Error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
