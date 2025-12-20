import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const profileId = params.id;
    const userId = 'mock-user-id';

    // Deactivate all profiles for this user
    await prisma.profile.updateMany({
      where: { userId },
      data: { isActive: false },
    });

    // Activate the selected profile
    const profile = await prisma.profile.update({
      where: { id: profileId },
      data: { isActive: true },
    });

    // Update user's current profile
    await prisma.user.update({
      where: { id: userId },
      data: { currentProfileId: profileId },
    });

    return NextResponse.json({ profile });
  } catch (error: any) {
    console.error('Activate profile error:', error);
    return NextResponse.json(
      { error: 'Failed to activate profile' },
      { status: 500 }
    );
  }
}









