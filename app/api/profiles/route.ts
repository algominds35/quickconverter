import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const userId = 'mock-user-id';

    const profiles = await prisma.profile.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ profiles });
  } catch (error: any) {
    console.error('Fetch profiles error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch profiles' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const userId = 'mock-user-id';
    const { name } = await request.json();

    // Check if profile with this name already exists
    const existing = await prisma.profile.findUnique({
      where: {
        userId_name: {
          userId,
          name,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Profile with this name already exists' },
        { status: 400 }
      );
    }

    // Deactivate all other profiles
    await prisma.profile.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false },
    });

    // Create new profile as active
    const profile = await prisma.profile.create({
      data: {
        userId,
        name,
        isActive: true,
      },
    });

    return NextResponse.json({ profile }, { status: 201 });
  } catch (error: any) {
    console.error('Create profile error:', error);
    return NextResponse.json(
      { error: 'Failed to create profile' },
      { status: 500 }
    );
  }
}









