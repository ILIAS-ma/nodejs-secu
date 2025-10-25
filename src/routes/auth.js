const express = require('express');
const router = express.Router();
const supabase = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_EXPIRES = process.env.JWT_EXPIRES || '1h';

// Middleware pour limiter les tentatives de connexion (5 secondes)
async function checkLoginAttempts(req, res, next) {
  const { email } = req.body;
  const ip = req.ip || req.connection.remoteAddress;
  
  // Vérifier les tentatives récentes
  const fiveSecondsAgo = new Date(Date.now() - 5000).toISOString();
  const { data: recentAttempts } = await supabase
    .from('login_attempts')
    .select('*')
    .eq('email', email)
    .gte('attempted_at', fiveSecondsAgo);
  
  if (recentAttempts && recentAttempts.length > 0) {
    return res.status(429).json({ error: 'Trop de tentatives de connexion. Attendez 5 secondes.' });
  }
  
  // Enregistrer cette tentative
  await supabase.from('login_attempts').insert({
    email,
    ip_address: ip
  });
  
  next();
}

// POST /register - Crée un utilisateur USER normal
router.post('/register', async (req,res)=>{
  const { name, email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const { data: role } = await supabase.from('roles').select('id').eq('name','USER').single();
  const { data, error } = await supabase.from('users').insert({
    name, email, password_hash: hash, role_id: role.id
  }).select().single();
  if (error) return res.status(400).json({error: error.message});
  res.json({
    message: "User created successfully",
    id: data.id, 
    email: data.email,
    role_id: role.id
  });
});

// POST /register-admin - Crée directement un utilisateur ADMIN
router.post('/register-admin', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }
    
    const hash = await bcrypt.hash(password, 10);
    
    // Créer directement avec le rôle ADMIN
    const { data, error } = await supabase
      .from('users')
      .insert({
        name,
        email,
        password_hash: hash,
        role_id: 1 // ADMIN
      })
      .select()
      .single();
    
    if (error) {
      return res.status(400).json({ error: error.message });
    }
    
    res.json({
      message: 'Admin user created successfully',
      user: {
        id: data.id,
        name: data.name,
        email: data.email,
        role_id: 1
      }
    });
  } catch (error) {
    console.error('Error creating admin:', error);
    res.status(500).json({ error: 'Failed to create admin user' });
  }
});

// POST /login
router.post('/login', checkLoginAttempts, async (req,res)=>{
  const { email, password } = req.body;
  const { data: user } = await supabase.from('users').select('*').eq('email', email).single();
  if (!user) return res.status(401).json({error:'Invalid credentials'});
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({error:'Invalid credentials'});
  const token = jwt.sign({
    sub: user.id,
    email: user.email,
    token_version: user.token_version
  }, process.env.JWT_SECRET, { expiresIn: JWT_EXPIRES });
  res.json({ token, expiresIn: JWT_EXPIRES });
});

// POST /register-admin - Créer directement un utilisateur ADMIN
router.post('/register-admin', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }
    
    const hash = await bcrypt.hash(password, 10);
    
    // Créer directement avec le rôle ADMIN
    const { data, error } = await supabase
      .from('users')
      .insert({
        name,
        email,
        password_hash: hash,
        role_id: 1 // ADMIN
      })
      .select()
      .single();
    
    if (error) {
      return res.status(400).json({ error: error.message });
    }
    
    res.json({
      message: 'Admin user created successfully',
      user: {
        id: data.id,
        name: data.name,
        email: data.email,
        role_id: 1
      }
    });
  } catch (error) {
    console.error('Error creating admin:', error);
    res.status(500).json({ error: 'Failed to create admin user' });
  }
});

// POST /register-premium - Créer directement un utilisateur PREMIUM
router.post('/register-premium', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }
    
    const hash = await bcrypt.hash(password, 10);
    
    // Créer directement avec le rôle PREMIUM
    const { data, error } = await supabase
      .from('users')
      .insert({
        name,
        email,
        password_hash: hash,
        role_id: 4 // PREMIUM
      })
      .select()
      .single();
    
    if (error) {
      return res.status(400).json({ error: error.message });
    }
    
    res.json({
      message: 'Premium user created successfully',
      user: {
        id: data.id,
        name: data.name,
        email: data.email,
        role_id: 4
      }
    });
  } catch (error) {
    console.error('Error creating premium user:', error);
    res.status(500).json({ error: 'Failed to create premium user' });
  }
});

// POST /promote-to-premium - Promouvoir un utilisateur en PREMIUM
router.post('/promote-to-premium', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    // Trouver l'utilisateur
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    if (userError || !user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Le promouvoir en PREMIUM
    const { error: updateError } = await supabase
      .from('users')
      .update({ role_id: 4 })
      .eq('id', user.id);
    
    if (updateError) {
      return res.status(400).json({ error: updateError.message });
    }
    
    res.json({ 
      message: 'User promoted to PREMIUM successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role_id: 4
      }
    });
  } catch (error) {
    console.error('Error promoting user:', error);
    res.status(500).json({ error: 'Failed to promote user' });
  }
});

module.exports = router;


