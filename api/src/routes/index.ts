import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import debtRoutes from '../modules/debts/debt.routes';
import statsRoutes from '../modules/stats/stats.routes';
import exportRoutes from '../modules/export/export.routes';

const router = Router();
router.use('/auth', authRoutes);
router.use('/debts', debtRoutes);
router.use('/stats', statsRoutes);
router.use('/debts/export', exportRoutes);

export default router;
