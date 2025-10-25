const jwt = require('jsonwebtoken');
const supabase = require('../db');

async function combinedAuthorizer(req, res, next) {
  const authHeader = req.header('authorization');
  const apiKey = req.header('x-api-key');
  
  // Si on a un token JWT
  if (authHeader) {
    try {
      const token = authHeader.split(' ')[1];
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      
      const { data: user } = await supabase
        .from('users')
        .select('*')
        .eq('id', payload.sub)
        .single();
        
      if (!user || user.token_version !== payload.token_version) {
        return res.status(401).json({ error: 'Token expired' });
      }
      
      req.user = user;
      req.authMethod = 'jwt';
      return next();
    } catch (error) {
      return res.status(401).json({ error: 'Invalid token' });
    }
  }
  
  // Si on a une clé API
  if (apiKey) {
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
      req.authMethod = 'api-key';
      return next();
    } catch (error) {
      return res.status(401).json({ error: 'Invalid API key' });
    }
  }
  
  // Aucune méthode d'authentification trouvée
  res.status(401).json({ error: 'Missing authorization' });
}

module.exports = combinedAuthorizer;


