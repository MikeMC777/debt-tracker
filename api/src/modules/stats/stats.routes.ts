import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth';
import { PrismaClient, DebtStatus } from '@prisma/client';
const prisma = new PrismaClient();
const router = Router();
router.use(requireAuth);

router.get('/summary', async (req, res, next) => {
  try {
    const userId = (req as any).user.id;
    const [paid, pending] = await Promise.all([
      prisma.debt.aggregate({ where: { userId, status: DebtStatus.PAID }, _sum: { amountCents: true } }),
      prisma.debt.aggregate({ where: { userId, status: DebtStatus.PENDING }, _sum: { amountCents: true } }),
    ]);
    res.json({
      totalPaid: paid._sum.amountCents ?? 0,
      totalPending: pending._sum.amountCents ?? 0
    });
  } catch (e) { next(e); }
});
export default router;
