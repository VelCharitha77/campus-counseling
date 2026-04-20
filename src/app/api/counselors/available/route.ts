import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import pool from '@/lib/mysql-pool';

export async function GET() {
  try {
    const [counselors] = await pool.query(`
      SELECT 
        c.counselor_id,
        c.name,
        c.email,
        c.phone,
        c.qualification,
        s.name as specialization_name
      FROM COUNSELOR c
      LEFT JOIN SPECIALIZATION s ON c.specialization_id = s.specialization_id
      WHERE c.available = TRUE
      ORDER BY c.name
    `);

    return NextResponse.json(counselors);
  } catch (error) {
    console.error('Error fetching available counselors:', error);
    return NextResponse.json(
      { error: 'Failed to fetch counselors' },
      { status: 500 }
    );
  }
}