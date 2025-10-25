const supabase = require('../db');

async function apiKeyAuthorizer(req, res, next) {
  const apiKey = req.header('x-api-key');
  
  if (!apiKey) {
    return res.status(401).json({ error: 'Missing API key' });
  }

  try {
    const { data: keyData, error } = await supabase
      .from('api_keys')
      .select(`
        *,
        users:user_id(*)
      `)
      .eq('key', apiKey)
      .single();

    if (error || !keyData) {
      return res.status(401).json({ error: 'Invalid API key' });
    }

    req.user = keyData.users;
    req.apiKey = keyData;
    next();
  } catch (error) {
    console.error('API key authentication error:', error);
    res.status(401).json({ error: 'Invalid API key' });
  }
}

module.exports = apiKeyAuthorizer;


