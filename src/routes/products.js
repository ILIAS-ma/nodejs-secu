const express = require('express');
const router = express.Router();
const supabase = require('../db');
const shopifyService = require('../services/shopify');
const authorizer = require('../middlewares/combined-auth');
const checkPermissions = require('../middlewares/permissions');

// POST /products - Créer un produit dans Shopify et l'enregistrer
router.post('/', authorizer, checkPermissions('can_post_products'), async (req, res) => {
  try {
    const { title, price, image_url } = req.body;
    
    if (!title || !price) {
      return res.status(400).json({ error: 'Title and price are required' });
    }

    // Créer le produit dans Shopify
    const shopifyProduct = await shopifyService.createProduct({ title, price });
    
    // Enregistrer dans notre base de données
    const { data, error } = await supabase
      .from('products')
      .insert({
        shopify_id: shopifyProduct.id,
        created_by: req.user.id,
        sales_count: 0,
        image_url: image_url || null
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({
      id: data.id,
      shopify_id: shopifyProduct.id,
      title: shopifyProduct.title,
      price: shopifyProduct.variants[0].price,
      sales_count: data.sales_count,
      created_by: req.user.id,
      image_url: data.image_url
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// GET /my-products-simple - Mes produits (version simplifiée)
router.get('/my-products-simple', authorizer, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('created_by', req.user.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    console.error('Error fetching my products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /products - Tous les produits (admin seulement)
router.get('/', authorizer, checkPermissions('can_get_users'), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        users:created_by(name, email)
      `);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    console.error('Error fetching all products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// GET /my-bests - Mes meilleurs produits triés par ventes (PREMIUM seulement)
router.get('/my-bests', authorizer, checkPermissions('can_post_products'), async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('created_by', req.user.id)
      .order('sales_count', { ascending: false })
      .limit(10); // Top 10 des meilleures ventes

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({
      success: true,
      count: data.length,
      bestsellers: data
    });
  } catch (error) {
    console.error('Error fetching bestsellers:', error);
    res.status(500).json({ error: 'Failed to fetch bestsellers' });
  }
});

module.exports = router;
