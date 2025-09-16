import { PrismaClient, DebtStatus } from '@prisma/client';
import { cache } from '../../lib/redis';
const prisma = new PrismaClient();

export async function listDebts(userId: string, status?: 'pending'|'paid') {
  const key = `debts:${userId}:${status ?? 'all'}`;
  const cached = await cache.get(key);
  if (cached) return JSON.parse(cached);
  const data = await prisma.debt.findMany({
    where: {
      userId,
      ...(status ? { status: status === 'paid' ? DebtStatus.PAID : DebtStatus.PENDING } : {})
    },
    orderBy: { createdAt: 'desc' }
  });
  await cache.setex(key, 60, JSON.stringify(data));
  return data;
}

export async function getDebt(userId: string, id: string) {
  const d = await prisma.debt.findFirst({ where: { id, userId } });
  if (!d) throw { status: 404, message: 'Debt not found' };
  return d;
}

export async function createDebt(userId: string, title: string, amountCents: number) {
  if (amountCents <= 0) throw { status: 400, message: 'amountCents must be > 0' };
  const res = await prisma.debt.create({ data: { userId, title, amountCents } });
  await cache.del(`debts:${userId}:all`); await cache.del(`debts:${userId}:pending`); await cache.del(`debts:${userId}:paid`);
  return res;
}

export async function updateDebt(userId: string, id: string, patch: Partial<{title:string;amountCents:number}>) {
  const d = await getDebt(userId, id);
  if (d.status === 'PAID') throw { status: 409, message: 'Paid debt cannot be edited' };
  if (patch.amountCents !== undefined && patch.amountCents <= 0) {
    throw { status: 400, message: 'amountCents must be > 0' };
  }
  const res = await prisma.debt.update({ where: { id }, data: patch });
  await cache.del(`debts:${userId}:all`); await cache.del(`debts:${userId}:pending`); await cache.del(`debts:${userId}:paid`);
  return res;
}

export async function deleteDebt(userId: string, id: string) {
  await getDebt(userId, id);
  const res = await prisma.debt.delete({ where: { id } });
  await cache.del(`debts:${userId}:all`); await cache.del(`debts:${userId}:pending`); await cache.del(`debts:${userId}:paid`);
  return res;
}

export async function markPaid(userId: string, id: string) {
  await getDebt(userId, id);
  const res = await prisma.debt.update({ where: { id }, data: { status: DebtStatus.PAID, paidAt: new Date() } });
  await cache.del(`debts:${userId}:all`); await cache.del(`debts:${userId}:pending`); await cache.del(`debts:${userId}:paid`);
  return res;
}
