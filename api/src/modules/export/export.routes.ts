import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const userId = (req as any).user.id;
    const format = (req.query.format as string ?? 'json').toLowerCase();
    const rows = await prisma.debt.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
    if (format === 'csv') {
      const header = 'id,title,amountCents,status,paidAt,createdAt,updatedAt';
      const csv = [header, ...rows.map(r => [
        r.id, JSON.stringify(r.title), r.amountCents, r.status, r.paidAt?.toISOString() ?? '', r.createdAt.toISOString(), r.updatedAt.toISOString()
      ].join(','))].join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="debts.csv"');
      res.send(csv);
    } else {
      res.json(rows);
    }
  } catch (e) { next(e); }
});

export default router;
