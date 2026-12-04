import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signToken, requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

authRouter.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ message: 'الاسم والبريد وكلمة السر مطلوبة' });
  if (!emailRe.test(email)) return res.status(400).json({ message: 'البريد الإلكتروني غير صحيح' });
  if (String(password).length < 6) return res.status(400).json({ message: 'كلمة السر لازم 6 أحرف على الأقل' });
  const exists = await User.findOne({ email: String(email).toLowerCase() });
  if (exists) return res.status(409).json({ message: 'البريد مسجل بالفعل' });
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: signToken(user), user: user.toPublic() });
});

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'البريد وكلمة السر مطلوبة' });
  const user = await User.findOne({ email: String(email).toLowerCase() });
  const ok = user && (await bcrypt.compare(String(password), user.passwordHash));
  if (!ok) return res.status(401).json({ message: 'بيانات الدخول غير صحيحة' });
  res.json({ token: signToken(user), user: user.toPublic() });
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user.toPublic() });
});
