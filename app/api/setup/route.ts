import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST() {
  try {
    // Check if mock user already exists
    let user = await prisma.user.findUnique({
      where: { email: 'demo@banktoqb.com' }
    });

    if (!user) {
      // Create default test user
      const hashedPassword = await bcrypt.hash('demo123', 10);
      
      user = await prisma.user.create({
        data: {
          id: 'mock-user-id',
          email: 'demo@banktoqb.com',
          password: hashedPassword,
          name: 'Demo User',
        },
      });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Setup complete',
      userId: user.id 
    });
  } catch (error: any) {
    console.error('Setup error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}








