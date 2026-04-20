import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import pool from '@/lib/mysql-pool';

export async function GET() {
  try {
    const [specializations] = await pool.query('SELECT * FROM SPECIALIZATION ORDER BY name');
    return NextResponse.json(specializations);
  } catch (error) {
    console.error('Error fetching specializations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch specializations' },
      { status: 500 }
    );
  }
}