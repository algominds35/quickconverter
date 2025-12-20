import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const ruleId = params.id;
    const body = await request.json();

    const rule = await prisma.rule.update({
      where: { id: ruleId },
      data: {
        name: body.name,
        condition: body.condition,
        action: body.action,
        isActive: body.isActive,
        priority: body.priority,
      },
    });

    return NextResponse.json({ rule });
  } catch (error: any) {
    console.error('Update rule error:', error);
    return NextResponse.json(
      { error: 'Failed to update rule' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const ruleId = params.id;

    await prisma.rule.delete({
      where: { id: ruleId },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete rule error:', error);
    return NextResponse.json(
      { error: 'Failed to delete rule' },
      { status: 500 }
    );
  }
}









