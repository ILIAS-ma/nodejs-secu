const express = require('express');
const router = express.Router();
const supabase = require('../db');
const authorizer = require('../middlewares/combined-auth');
const checkPermissions = require('../middlewares/permissions');

// GET /my-user
router.get('/my-user', authorizer, async (req,res)=>{
  res.json({
    id: req.user.id,
    name: req.user.name,
    email: req.user.email,
    role_id: req.user.role_id
  });
});

// GET /users-debug - Debug endpoint pour voir tous les utilisateurs
router.get('/users-debug', authorizer, async (req, res) => {
  console.log('🔍 DEBUG USER INFO:');
  console.log('- User:', req.user);
  console.log('- Role ID:', req.user.role_id);
  
  const { data } = await supabase.from('users').select('id,name,email,role_id');
  res.json({
    currentUser: req.user,
    allUsers: data
  });
});

module.exports = router;
