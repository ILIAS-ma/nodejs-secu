const express = require('express');
const router = express.Router();
const supabase = require('../db');
const authorizer = require('../middlewares/auth');
const crypto = require('crypto');

// POST /api-keys - Générer une nouvelle clé API
router.post('/', authorizer, async (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    // Générer une clé API unique
    const apiKey = crypto.randomBytes(32).toString('hex');
    
    // Enregistrer dans la base de données
    const { data, error } = await supabase
      .from('api_keys')
      .insert({
        name,
        key: apiKey,
        user_id: req.user.id,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({
      id: data.id,
      name: data.name,
      key: data.key,
      created_at: data.created_at
    });
  } catch (error) {
    console.error('Error creating API key:', error);
    res.status(500).json({ error: 'Failed to create API key' });
  }
});

// GET /api-keys - Lister les clés API de l'utilisateur
router.get('/', authorizer, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('api_keys')
      .select('id, name, created_at')
      .eq('user_id', req.user.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    console.error('Error fetching API keys:', error);
    res.status(500).json({ error: 'Failed to fetch API keys' });
  }
});

// DELETE /api-keys/:id - Supprimer une clé API
router.delete('/:id', authorizer, async (req, res) => {
  try {
    const { id } = req.params;
    
    const { error } = await supabase
      .from('api_keys')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'API key deleted successfully' });
  } catch (error) {
    console.error('Error deleting API key:', error);
    res.status(500).json({ error: 'Failed to delete API key' });
  }
});

module.exports = router;


