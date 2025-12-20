import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    // In real app, get userId from session
    const userId = 'mock-user-id';

    const rules = await prisma.rule.findMany({
      where: { userId },
      orderBy: { priority: 'asc' },
    });

    return NextResponse.json({ rules });
  } catch (error: any) {
    console.error('Fetch rules error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch rules' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const userId = 'mock-user-id';
    const body = await request.json();

    const rule = await prisma.rule.create({
      data: {
        userId,
        name: body.name,
        condition: body.condition,
        action: body.action,
        isActive: body.isActive ?? true,
        priority: body.priority ?? 0,
      },
    });

    return NextResponse.json({ rule }, { status: 201 });
  } catch (error: any) {
    console.error('Create rule error:', error);
    return NextResponse.json(
      { error: 'Failed to create rule' },
      { status: 500 }
    );
  }
}









