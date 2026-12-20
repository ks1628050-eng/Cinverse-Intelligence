import bcrypt from 'bcryptjs';
import { createRecord, findOneRecord, safeUser, updateRecord } from '../services/dataService.js';
import { signToken } from '../middleware/auth.js';

export async function register(req, res) {
  const { name, email, password, role = 'creator' } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await findOneRecord('users', { email: normalizedEmail });
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const allowedRole = ['user', 'creator', 'guest'].includes(role) ? role : 'user';
  const user = await createRecord('users', {
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: allowedRole,
    bio: '',
    preferences: { theme: 'dark', defaultUniverseSlug: 'mcu', showSpeculativeLinks: true },
    recentlyExploredSlugs: ['mcu'],
  });
  const token = signToken(user);
  return res.status(201).json({ token, user: await safeUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const user = await findOneRecord('users', { email: normalizedEmail });
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const token = signToken(user);
  return res.json({ token, user: await safeUser(user) });
}

export async function getMe(req, res) {
  return res.json({ user: req.user });
}

export async function updateProfile(req, res) {
  const patch = {};
  if (req.body.name) patch.name = req.body.name.trim();
  if (typeof req.body.bio === 'string') patch.bio = req.body.bio;
  if (req.body.preferences) {
    patch.preferences = { ...(req.user.preferences || {}), ...req.body.preferences };
  }
  const updated = await updateRecord('users', req.user.id, patch);
  return res.json({ user: await safeUser(updated) });
}
