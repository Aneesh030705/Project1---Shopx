const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

function parseTokenFromHeader(req){
  const auth = req.headers && req.headers.authorization;
  if (!auth || typeof auth !== 'string') return null;
  if (!auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
}

function requireAuth(req, res, next){
  try{
    const token = parseTokenFromHeader(req);
    if (!token) return res.status(401).json({ message: 'Authorization required' });
    let payload;
    try{ payload = jwt.verify(token, JWT_SECRET); } catch(e){ return res.status(401).json({ message: 'Invalid token' }); }
    req.user = { id: payload.userId, role: payload.role };
    return next();
  }catch(err){ console.error('requireAuth error', err); return res.status(500).json({ message: 'Server error' }); }
}

function requireAdmin(req, res, next){
  try{
    const token = parseTokenFromHeader(req);
    if (!token) return res.status(401).json({ message: 'Authorization required' });
    let payload;
    try{ payload = jwt.verify(token, JWT_SECRET); } catch(e){ return res.status(401).json({ message: 'Invalid token' }); }
    if (!payload || payload.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
    req.user = { id: payload.userId, role: payload.role };
    return next();
  }catch(err){ console.error('requireAdmin error', err); return res.status(500).json({ message: 'Server error' }); }
}

module.exports = { requireAuth, requireAdmin };
