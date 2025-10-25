const jwt = require('jsonwebtoken');
const supabase = require('../db');

async function authorizer(req, res, next) {
  const auth = req.header('authorization');
  if (!auth) return res.status(401).json({error: 'Missing authorization'});
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const { data: user } = await supabase.from('users').select('*').eq('id', payload.sub).single();
    if (!user || user.token_version !== payload.token_version) return res.status(401).json({error:'Token expired'});
    req.user = user;
    next();
  } catch(e) {
    res.status(401).json({error:'Invalid token'});
  }
}

module.exports = authorizer;


