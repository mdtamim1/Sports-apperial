import { db } from '@/lib/db';
import type { CustomerInquiry } from '@prisma/client';

export interface CreateInquiryInput {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  ipAddress?: string;
}

export interface InquiryFilterParams {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export async function purgeExpiredInquiries(): Promise<number> {
  try {
    const result = await db.customerInquiry.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
    return result.count;
  } catch (error) {
    console.error('[PURGE_INQUIRIES_ERROR]', error);
    return 0;
  }
}

export async function createInquiry(input: CreateInquiryInput): Promise<CustomerInquiry> {
  await purgeExpiredInquiries();

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  return db.customerInquiry.create({
    data: {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone ? input.phone.trim() : null,
      subject: input.subject.trim(),
      message: input.message.trim(),
      ipAddress: input.ipAddress || null,
      status: 'NEW',
      createdAt: now,
      expiresAt,
    },
  });
}

export async function getInquiries(params?: InquiryFilterParams) {
  await purgeExpiredInquiries();

  const status = params?.status && params.status !== 'ALL' ? params.status : undefined;
  const search = params?.search?.trim() || undefined;
  const page = Math.max(1, params?.page || 1);
  const limit = Math.min(100, Math.max(1, params?.limit || 25));
  const skip = (page - 1) * limit;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: any = {};

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { email: { contains: search } },
      { phone: { contains: search } },
      { subject: { contains: search } },
      { message: { contains: search } },
    ];
  }

  const [inquiries, total, newCount, reviewedCount, resolvedCount] = await Promise.all([
    db.customerInquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    db.customerInquiry.count({ where }),
    db.customerInquiry.count({ where: { status: 'NEW' } }),
    db.customerInquiry.count({ where: { status: 'REVIEWED' } }),
    db.customerInquiry.count({ where: { status: 'RESOLVED' } }),
  ]);

  return {
    inquiries,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    counts: {
      total: newCount + reviewedCount + resolvedCount,
      new: newCount,
      reviewed: reviewedCount,
      resolved: resolvedCount,
    },
  };
}

export async function getInquiryStats() {
  await purgeExpiredInquiries();

  const [newCount, total] = await Promise.all([
    db.customerInquiry.count({ where: { status: 'NEW' } }),
    db.customerInquiry.count(),
  ]);

  return { newCount, total };
}

export async function updateInquiryStatus(
  id: string,
  status: 'NEW' | 'REVIEWED' | 'RESOLVED',
  adminNotes?: string
) {
  return db.customerInquiry.update({
    where: { id },
    data: {
      status,
      resolvedAt: status === 'RESOLVED' ? new Date() : null,
      adminNotes: adminNotes !== undefined ? adminNotes : undefined,
    },
  });
}

export async function deleteInquiry(id: string) {
  return db.customerInquiry.delete({
    where: { id },
  });
}
