const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
require('dotenv').config();

class ShopifyService {
  constructor() {
    this.shopDomain = process.env.SHOPIFY_SHOP_DOMAIN;
    this.accessToken = process.env.SHOPIFY_ACCESS_TOKEN;
    this.apiVersion = process.env.SHOPIFY_API_VERSION;
    this.baseUrl = `https://${this.shopDomain}/admin/api/${this.apiVersion}`;
  }

  async createProduct(productData) {
    try {
      // Pour les tests, simulons une réponse Shopify
      console.log('Creating product in Shopify:', productData);
      
      // Simulation d'un produit Shopify créé
      const mockProduct = {
        id: Math.floor(Math.random() * 1000000) + 1000000, // ID aléatoire
        title: productData.title,
        variants: [{
          price: productData.price
        }]
      };
      
      console.log('Mock Shopify product created:', mockProduct);
      return mockProduct;
      
      /* Code réel Shopify (commenté pour les tests)
      const response = await fetch(`${this.baseUrl}/products.json`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Access-Token': this.accessToken
        },
        body: JSON.stringify({
          product: {
            title: productData.title,
            variants: [{
              price: productData.price
            }]
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Shopify API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.product;
      */
    } catch (error) {
      console.error('Error creating product in Shopify:', error);
      throw error;
    }
  }

  async getProduct(shopifyId) {
    try {
      // Pour les tests, simulons une réponse Shopify
      console.log('Fetching product from Shopify:', shopifyId);
      
      // Simulation d'un produit Shopify
      const mockProduct = {
        id: shopifyId,
        title: `Product ${shopifyId}`,
        variants: [{
          price: '29.99'
        }]
      };
      
      console.log('Mock Shopify product fetched:', mockProduct);
      return mockProduct;
      
      /* Code réel Shopify (commenté pour les tests)
      const response = await fetch(`${this.baseUrl}/products/${shopifyId}.json`, {
        headers: {
          'X-Shopify-Access-Token': this.accessToken
        }
      });

      if (!response.ok) {
        throw new Error(`Shopify API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.product;
      */
    } catch (error) {
      console.error('Error fetching product from Shopify:', error);
      throw error;
    }
  }
}

module.exports = new ShopifyService();