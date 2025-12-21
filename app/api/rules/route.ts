import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/rules - List all rules for user
export async function GET(req: NextRequest) {
  try {
    // TODO: Get real user ID from session
    const userId = 'mock-user-id';

    const rules = await prisma.rule.findMany({
      where: { userId },
      orderBy: [
        { priority: 'asc' },
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json({ rules });
  } catch (error) {
    console.error('Error fetching rules:', error);
    return NextResponse.json(
      { error: 'Failed to fetch rules' },
      { status: 500 }
    );
  }
}

// POST /api/rules - Create new rule
export async function POST(req: NextRequest) {
  try {
    // TODO: Get real user ID from session
    const userId = 'mock-user-id';

    const body = await req.json();
    const { name, description, condition, action, priority, isActive } = body;

    // Validate required fields
    if (!name || !condition || !action) {
      return NextResponse.json(
        { error: 'Name, condition, and action are required' },
        { status: 400 }
      );
    }

    // Validate condition structure
    if (!condition.field || !condition.operator || condition.value === undefined) {
      return NextResponse.json(
        { error: 'Condition must have field, operator, and value' },
        { status: 400 }
      );
    }

    const rule = await prisma.rule.create({
      data: {
        userId,
        name,
        description: description || null,
        condition,
        action,
        priority: priority || 0,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json({ rule }, { status: 201 });
  } catch (error) {
    console.error('Error creating rule:', error);
    return NextResponse.json(
      { error: 'Failed to create rule' },
      { status: 500 }
    );
  }
}










