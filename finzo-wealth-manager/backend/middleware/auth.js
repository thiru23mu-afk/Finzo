const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Express Middleware to verify Supabase JWT Access Tokens
 * Checks for Authorization: Bearer <token>
 */
async function verifySupabaseToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: Missing or invalid Authorization header' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized: Token not provided' });
    }

    // Verify JWT token with Supabase Auth
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid or expired token', details: error ? error.message : 'User not found' });
    }

    // Attach authenticated user to request
    req.user = user;
    req.token = token;
    next();
  } catch (err) {
    console.error('JWT Verification Middleware Error:', err);
    return res.status(500).json({ error: 'Internal Server Error during authentication' });
  }
}

module.exports = { verifySupabaseToken, supabase };
