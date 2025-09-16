import { PrismaClient, DebtStatus } from '@prisma/client';
const prisma = new PrismaClient();

export async function listDebts(userId: string, status?: 'pending'|'paid') {
  return prisma.debt.findMany({
    where: {
      userId,
      ...(status ? { status: status === 'paid' ? DebtStatus.PAID : DebtStatus.PENDING } : {})
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function getDebt(userId: string, id: string) {
  const d = await prisma.debt.findFirst({ where: { id, userId } });
  if (!d) throw { status: 404, message: 'Debt not found' };
  return d;
}

export async function createDebt(userId: string, title: string, amountCents: number) {
  if (amountCents <= 0) throw { status: 400, message: 'amountCents must be > 0' };
  return prisma.debt.create({ data: { userId, title, amountCents } });
}

export async function updateDebt(userId: string, id: string, patch: Partial<{title:string;amountCents:number}>) {
  const d = await getDebt(userId, id);
  if (d.status === 'PAID') throw { status: 409, message: 'Paid debt cannot be edited' };
  if (patch.amountCents !== undefined && patch.amountCents <= 0) {
    throw { status: 400, message: 'amountCents must be > 0' };
  }
  return prisma.debt.update({ where: { id }, data: patch });
}

export async function deleteDebt(userId: string, id: string) {
  await getDebt(userId, id);
  return prisma.debt.delete({ where: { id } });
}

export async function markPaid(userId: string, id: string) {
  await getDebt(userId, id);
  return prisma.debt.update({ where: { id }, data: { status: DebtStatus.PAID, paidAt: new Date() } });
}
