const express = require('express');
const router = express.Router();
const supabase = require('../db');
const crypto = require('crypto');

// Middleware pour vérifier la signature HMAC de Shopify
function verifyShopifyWebhook(req, res, next) {
  const signature = req.get('x-shopify-hmac-sha256');
  const body = JSON.stringify(req.body);
  
  if (!signature) {
    return res.status(401).json({ error: 'Missing signature' });
  }

  // Calculer le HMAC avec la clé secrète du webhook
  const hmac = crypto.createHmac('sha256', process.env.SHOPIFY_WEBHOOK_SECRET || 'your-webhook-secret');
  hmac.update(body, 'utf8');
  const calculatedSignature = hmac.digest('base64');

  // Comparer les signatures
  if (signature !== calculatedSignature) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  next();
}

// POST /webhooks/shopify-sales - Webhook pour les ventes Shopify
router.post('/shopify-sales', /* verifyShopifyWebhook, */ async (req, res) => {
  try {
    const order = req.body;
    
    console.log('Received Shopify order webhook:', order.id);
    
    // Traiter chaque ligne de commande
    for (const lineItem of order.line_items) {
      // Trouver le produit dans notre base de données par shopify_id
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('shopify_id', lineItem.product_id)
        .single();

      if (productError || !product) {
        console.log(`Product not found for shopify_id: ${lineItem.product_id}`);
        continue;
      }

      // Incrémenter le compteur de ventes
      const { error: updateError } = await supabase
        .from('products')
        .update({
          sales_count: product.sales_count + lineItem.quantity
        })
        .eq('id', product.id);

      if (updateError) {
        console.error('Error updating sales count:', updateError);
      } else {
        console.log(`Updated sales count for product ${product.id}: +${lineItem.quantity}`);
      }
    }

    res.status(200).json({ message: 'Webhook processed successfully' });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ error: 'Failed to process webhook' });
  }
});

module.exports = router;


