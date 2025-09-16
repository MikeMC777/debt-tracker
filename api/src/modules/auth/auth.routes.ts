import { Router } from 'express';
import { z } from 'zod';
import { login, register } from './auth.service';

const router = Router();

const credsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

router.post('/register', async (req, res, next) => {
  try {
    const { email, password } = credsSchema.parse(req.body);
    const data = await register(email, password);
    res.status(201).json(data);
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = credsSchema.parse(req.body);
    const data = await login(email, password);
    res.json(data);
  } catch (e) { next(e); }
});

export default router;
