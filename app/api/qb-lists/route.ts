import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { parseIIFLists, filterHidden } from '@/lib/iif-list-parser';

// POST - Import QuickBooks lists from IIF file
export async function POST(request: Request) {
  try {
    const { iifContent } = await request.json();

    if (!iifContent || typeof iifContent !== 'string') {
      return NextResponse.json(
        { error: 'IIF content is required' },
        { status: 400 }
      );
    }

    // In a real app, get userId from session
    const userId = 'mock-user-id';

    // Parse IIF file
    const parsed = parseIIFLists(iifContent);

    // Filter out hidden items
    const customers = filterHidden(parsed.customers);
    const vendors = filterHidden(parsed.vendors);
    const otherNames = filterHidden(parsed.otherNames);
    const accounts = filterHidden(parsed.accounts);
    const classes = filterHidden(parsed.classes);

    // Delete existing lists for this user
    await prisma.qBList.deleteMany({
      where: { userId },
    });

    // Prepare data for bulk insert
    const listsToInsert = [
      ...customers.map(c => ({
        userId,
        type: 'CUSTOMER',
        name: c.name,
        fullName: c.fullName || c.name,
        data: c as any,
      })),
      ...vendors.map(v => ({
        userId,
        type: 'VENDOR',
        name: v.name,
        fullName: v.fullName || v.name,
        data: v as any,
      })),
      ...otherNames.map(o => ({
        userId,
        type: 'OTHERNAME',
        name: o.name,
        fullName: o.fullName || o.name,
        data: o as any,
      })),
      ...accounts.map(a => ({
        userId,
        type: 'ACCOUNT',
        name: a.name,
        fullName: a.name,
        data: a as any,
      })),
      ...classes.map(c => ({
        userId,
        type: 'CLASS',
        name: c.name,
        fullName: c.fullName || c.name,
        data: c as any,
      })),
    ];

    // Bulk insert
    await prisma.qBList.createMany({
      data: listsToInsert,
      skipDuplicates: true,
    });

    return NextResponse.json({
      success: true,
      counts: {
        customers: customers.length,
        vendors: vendors.length,
        otherNames: otherNames.length,
        accounts: accounts.length,
        classes: classes.length,
        total: listsToInsert.length,
      },
    });
  } catch (error: any) {
    console.error('QB List import error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to import QB lists' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// GET - Fetch QuickBooks lists for user
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // CUSTOMER, VENDOR, ACCOUNT, etc.

    // In a real app, get userId from session
    const userId = 'mock-user-id';

    const where: any = { userId };
    if (type) {
      where.type = type;
    }

    const lists = await prisma.qBList.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    // Group by type
    const grouped = {
      customers: lists.filter(l => l.type === 'CUSTOMER'),
      vendors: lists.filter(l => l.type === 'VENDOR'),
      otherNames: lists.filter(l => l.type === 'OTHERNAME'),
      accounts: lists.filter(l => l.type === 'ACCOUNT'),
      classes: lists.filter(l => l.type === 'CLASS'),
    };

    return NextResponse.json(grouped);
  } catch (error: any) {
    console.error('Fetch QB lists error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch QB lists' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE - Clear all QB lists for user
export async function DELETE(request: Request) {
  try {
    // In a real app, get userId from session
    const userId = 'mock-user-id';

    await prisma.qBList.deleteMany({
      where: { userId },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete QB lists error:', error);
    return NextResponse.json(
      { error: 'Failed to delete QB lists' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
















