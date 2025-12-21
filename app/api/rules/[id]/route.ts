import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/rules/[id] - Get single rule
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // TODO: Get real user ID from session
    const userId = 'mock-user-id';

    const rule = await prisma.rule.findFirst({
      where: {
        id: params.id,
        userId,
      },
    });

    if (!rule) {
      return NextResponse.json(
        { error: 'Rule not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ rule });
  } catch (error) {
    console.error('Error fetching rule:', error);
    return NextResponse.json(
      { error: 'Failed to fetch rule' },
      { status: 500 }
    );
  }
}

// PATCH /api/rules/[id] - Update rule
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // TODO: Get real user ID from session
    const userId = 'mock-user-id';

    const body = await req.json();
    const { name, description, condition, action, priority, isActive } = body;

    // Check if rule exists and belongs to user
    const existingRule = await prisma.rule.findFirst({
      where: {
        id: params.id,
        userId,
      },
    });

    if (!existingRule) {
      return NextResponse.json(
        { error: 'Rule not found' },
        { status: 404 }
      );
    }

    // Update rule
    const rule = await prisma.rule.update({
      where: { id: params.id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(condition !== undefined && { condition }),
        ...(action !== undefined && { action }),
        ...(priority !== undefined && { priority }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({ rule });
  } catch (error) {
    console.error('Error updating rule:', error);
    return NextResponse.json(
      { error: 'Failed to update rule' },
      { status: 500 }
    );
  }
}

// DELETE /api/rules/[id] - Delete rule
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // TODO: Get real user ID from session
    const userId = 'mock-user-id';

    // Check if rule exists and belongs to user
    const existingRule = await prisma.rule.findFirst({
      where: {
        id: params.id,
        userId,
      },
    });

    if (!existingRule) {
      return NextResponse.json(
        { error: 'Rule not found' },
        { status: 404 }
      );
    }

    // Delete rule
    await prisma.rule.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting rule:', error);
    return NextResponse.json(
      { error: 'Failed to delete rule' },
      { status: 500 }
    );
  }
}










