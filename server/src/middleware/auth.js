import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { findByIdRecord, safeUser } from '../services/dataService.js';

export function signToken(user) {
  return jwt.sign(
    {
      sub: String(user.id ?? user._id),
      role: user.role,
      email: user.email,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }
  try {
    const token = header.slice(7);
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await findByIdRecord('users', decoded.sub);
    req.user = user ? await safeUser(user) : null;
  } catch {
    req.user = null;
  }
  return next();
}

export async function requireAuth(req, res, next) {
  await optionalAuth(req, res, () => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }
    return next();
  });
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions for this action.' });
    }
    return next();
  };
}
