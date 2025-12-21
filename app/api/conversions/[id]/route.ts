import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const conversionId = params.id;

    const conversion = await prisma.conversion.findUnique({
      where: { id: conversionId },
    });

    if (!conversion) {
      return NextResponse.json(
        { error: 'Conversion not found' },
        { status: 404 }
      );
    }

    const transactions = await prisma.transaction.findMany({
      where: { conversionId },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json({ conversion, transactions });
  } catch (error: any) {
    console.error('Fetch conversion error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch conversion' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const conversionId = params.id;
    const { transactions } = await request.json();

    // Update transactions
    for (const transaction of transactions) {
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          date: new Date(transaction.date),
          description: transaction.description,
          amount: transaction.amount,
          type: transaction.type,
          category: transaction.category,
          memo: transaction.memo,
          edited: true,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Update transactions error:', error);
    return NextResponse.json(
      { error: 'Failed to update transactions' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}










