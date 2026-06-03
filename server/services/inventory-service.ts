import { prisma } from '@/lib/prisma';

export const inventoryService = {
  getAll: async () => prisma.inventoryItem.findMany({ orderBy: { name: 'asc' } }),
  getById: async (id: string) => prisma.inventoryItem.findUnique({ where: { id } }),
  create: async (data: any) =>
    prisma.inventoryItem.create({
      data: {
        name: data.name,
        sku: data.sku || undefined,
        description: data.description || undefined,
        unit: data.unit || 'pcs',
        unitCost: data.unitCost || 0,
        quantityOnHand: data.quantityOnHand || 0,
        reorderLevel: data.reorderLevel || 0,
      },
    }),
  update: async (id: string, data: any) =>
    prisma.inventoryItem.update({
      where: { id },
      data: {
        name: data.name,
        sku: data.sku || undefined,
        description: data.description || undefined,
        unit: data.unit || 'pcs',
        unitCost: data.unitCost || 0,
        quantityOnHand: data.quantityOnHand || 0,
        reorderLevel: data.reorderLevel || 0,
      },
    }),
  purchase: async (itemId: string, quantity: number, note?: string, bookingId?: string) =>
    prisma.$transaction(async (tx) => {
      const item = await tx.inventoryItem.update({
        where: { id: itemId },
        data: { quantityOnHand: { increment: quantity } },
      });
      const transaction = await tx.inventoryTransaction.create({
        data: {
          inventoryItemId: itemId,
          quantity,
          transactionType: 'PURCHASE',
          note,
          bookingId,
        },
      });
      return { item, transaction };
    }),
  consume: async (itemId: string, quantity: number, bookingId?: string, notes?: string) =>
    prisma.$transaction(async (tx) => {
      const item = await tx.inventoryItem.findUnique({ where: { id: itemId } });
      if (!item) throw new Error('Inventory item not found');
      if (item.quantityOnHand < quantity) throw new Error('Insufficient inventory quantity');
      const updated = await tx.inventoryItem.update({
        where: { id: itemId },
        data: { quantityOnHand: { decrement: quantity } },
      });
      const consumption = await tx.inventoryConsumption.create({
        data: {
          inventoryItemId: itemId,
          bookingId,
          quantityUsed: quantity,
          notes,
        },
      });
      return { item: updated, consumption };
    }),
  listTransactions: async (itemId?: string) =>
    prisma.inventoryTransaction.findMany({
      where: itemId ? { inventoryItemId: itemId } : undefined,
      orderBy: { createdAt: 'desc' },
    }),
  listConsumptions: async (itemId?: string) =>
    prisma.inventoryConsumption.findMany({
      where: itemId ? { inventoryItemId: itemId } : undefined,
      orderBy: { consumedAt: 'desc' },
    }),
};
