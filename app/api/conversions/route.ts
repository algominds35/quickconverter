import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { applyRules } from '@/lib/rules-engine';

export async function POST(request: Request) {
  try {
    const { filename, bankDetected, transactions } = await request.json();

    // In a real app, you'd get the userId from the session
    // For now, we'll use a mock userId
    const userId = 'mock-user-id';

    // Ensure mock user exists (use upsert to avoid conflicts)
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('demo123', 10);
    
    const user = await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: {
        id: userId,
        email: 'demo@banktoqb.com',
        password: hashedPassword,
        name: 'Demo User',
      },
    });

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

    // Fetch user's active rules
    const rules = await prisma.rule.findMany({
      where: {
        userId,
        isActive: true,
      },
      orderBy: [
        { priority: 'asc' },
        { createdAt: 'desc' },
      ],
    });

    // Prepare transactions for rule application
    const rawTransactions = transactions.map((t: any) => ({
      id: '',
      conversionId: conversion.id,
      date: new Date(t.date),
      description: t.description,
      amount: t.amount,
      type: t.type,
      account: null,
      category: null,
      memo: null,
      payee: null,
      class: null,
      edited: false,
      createdAt: new Date(),
    }));

    // Apply rules to transactions
    const processedTransactions = rules.length > 0 
      ? applyRules(rawTransactions, rules)
      : rawTransactions;

    // Create transactions with applied rules
    await prisma.transaction.createMany({
      data: processedTransactions.map((t: any) => ({
        conversionId: conversion.id,
        date: new Date(t.date),
        description: t.description,
        amount: t.amount,
        type: t.type,
        account: t.account || null,
        category: t.category || null,
        memo: t.memo || null,
        payee: t.payee || null,
        class: t.class || null,
        edited: false,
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
  } finally {
    // Disconnect in serverless to prevent prepared statement conflicts
    await prisma.$disconnect();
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
  } finally {
    // Disconnect in serverless to prevent prepared statement conflicts
    await prisma.$disconnect();
  }
}










