require('dotenv').config();
const express = require('express');
const health = require('./routes/health');
const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const productsRoutes = require('./routes/products');
const apiKeysRoutes = require('./routes/api-keys');
const webhooksRoutes = require('./routes/webhooks');
const uploadRoutes = require('./routes/upload');

const app = express();
app.use(express.json());
app.use('/uploads', express.static('uploads')); // Servir les fichiers statiques
app.use('/health', health);
app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use('/products', productsRoutes);
app.use('/api-keys', apiKeysRoutes);
app.use('/webhooks', webhooksRoutes);
app.use('/upload', uploadRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
