import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { filename, bankDetected, transactions } = await request.json();

    // In a real app, you'd get the userId from the session
    // For now, we'll use a mock userId
    const userId = 'mock-user-id';

    // Test database connection first
    try {
      await prisma.$connect();
    } catch (dbError: any) {
      console.error('Database connection error:', dbError);
      return NextResponse.json(
        { 
          error: 'Database connection failed', 
          details: dbError.message,
          hint: 'Check DATABASE_URL in Vercel environment variables'
        },
        { status: 500 }
      );
    }

    // Ensure mock user exists
    let user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      // Create default user if it doesn't exist
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('demo123', 10);
      
      user = await prisma.user.create({
        data: {
          id: userId,
          email: 'demo@banktoqb.com',
          password: hashedPassword,
          name: 'Demo User',
        },
      });
    }

    // Create conversion
    const conversion = await prisma.conversion.create({
      data: {
        userId,
        originalFilename: filename,
        bankDetected,
        transactionCount: transactions.length,
        status: 'processing',
      },
    });

    // Create transactions
    await prisma.transaction.createMany({
      data: transactions.map((t: any) => ({
        conversionId: conversion.id,
        date: new Date(t.date),
        description: t.description,
        amount: t.amount,
        type: t.type,
      })),
    });

    // Update conversion status
    await prisma.conversion.update({
      where: { id: conversion.id },
      data: { status: 'completed' },
    });

    return NextResponse.json(
      { conversionId: conversion.id },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Conversion creation error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to create conversion',
        details: error.message,
        code: error.code,
        meta: error.meta
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    // In a real app, you'd get the userId from the session
    const userId = 'mock-user-id';

    const conversions = await prisma.conversion.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return NextResponse.json({ conversions });
  } catch (error: any) {
    console.error('Fetch conversions error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch conversions' },
      { status: 500 }
    );
  }
}










