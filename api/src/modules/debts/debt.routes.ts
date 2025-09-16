import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middlewares/auth';
import { listDebts, getDebt, createDebt, updateDebt, deleteDebt, markPaid } from './debt.service';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const status = (req.query.status as string|undefined);
    const data = await listDebts((req as any).user.id, status as any);
    res.json(data);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const data = await getDebt((req as any).user.id, req.params.id);
    res.json(data);
  } catch (e) { next(e); }
});

const createSchema = z.object({ title: z.string().min(1), amountCents: z.number().int() });
router.post('/', async (req, res, next) => {
  try {
    const body = createSchema.parse(req.body);
    const data = await createDebt((req as any).user.id, body.title, body.amountCents);
    res.status(201).json(data);
  } catch (e) { next(e); }
});

const patchSchema = z.object({ title: z.string().min(1), amountCents: z.number().int() });
router.patch('/:id', async (req, res, next) => {
  try {
    const body = patchSchema.parse(req.body);
    const data = await updateDebt((req as any).user.id, req.params.id, body);
    res.json(data);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const data = await deleteDebt((req as any).user.id, req.params.id);
    res.json(data);
  } catch (e) { next(e); }
});

router.post('/:id/pay', async (req, res, next) => {
  try {
    const data = await markPaid((req as any).user.id, req.params.id);
    res.json(data);
  } catch (e) { next(e); }
});

export default router;
