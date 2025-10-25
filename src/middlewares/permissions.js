const supabase = require('../db');
function checkPermissions(permissionKey){
  return async (req,res,next)=>{
    const { data: role } = await supabase.from('roles').select('*').eq('id', req.user.role_id).single();
    if(role[permissionKey]) return next();
    res.status(403).json({error:'No permission'});
  }
}
module.exports = checkPermissions;


