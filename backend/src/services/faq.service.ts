import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/ApiError';
import { CreateFaqInput, UpdateFaqInput } from '../validators/faq.validator';

const faqSelect = {
  id: true,
  question: true,
  answer: true,
  category: true,
  isPublished: true,
  createdAt: true,
  updatedAt: true,
  author: {
    select: {
      id: true,
      email: true,
    },
  },
} as const;

export async function listFaqs(options: {
  search?: string;
  category?: string;
  publishedOnly: boolean;
}) {
  const where: Prisma.FaqWhereInput = {};

  if (options.publishedOnly) {
    where.isPublished = true;
  }

  if (options.category) {
    where.category = { equals: options.category, mode: 'insensitive' };
  }

  if (options.search) {
    where.OR = [
      { question: { contains: options.search, mode: 'insensitive' } },
      { answer: { contains: options.search, mode: 'insensitive' } },
      { category: { contains: options.search, mode: 'insensitive' } },
    ];
  }

  const [faqs, categories] = await Promise.all([
    prisma.faq.findMany({
      where,
      select: faqSelect,
      orderBy: [{ category: 'asc' }, { updatedAt: 'desc' }],
    }),
    prisma.faq.findMany({
      where: options.publishedOnly ? { isPublished: true } : {},
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    }),
  ]);

  return {
    faqs,
    categories: categories.map((c) => c.category),
  };
}

export async function createFaq(adminId: string, input: CreateFaqInput) {
  return prisma.faq.create({
    data: {
      question: input.question,
      answer: input.answer,
      category: input.category,
      isPublished: input.isPublished,
      createdBy: adminId,
    },
    select: faqSelect,
  });
}

export async function updateFaq(id: string, input: UpdateFaqInput) {
  const existing = await prisma.faq.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    throw new ApiError(404, 'FAQ entry not found.', 'FAQ_NOT_FOUND');
  }

  const data: Prisma.FaqUpdateInput = {};
  if (input.question !== undefined) data.question = input.question;
  if (input.answer !== undefined) data.answer = input.answer;
  if (input.category !== undefined) data.category = input.category;
  if (input.isPublished !== undefined) data.isPublished = input.isPublished;

  return prisma.faq.update({
    where: { id },
    data,
    select: faqSelect,
  });
}

export async function deleteFaq(id: string) {
  const existing = await prisma.faq.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    throw new ApiError(404, 'FAQ entry not found.', 'FAQ_NOT_FOUND');
  }

  await prisma.faq.delete({ where: { id } });
  return { deletedFaqId: id };
}
