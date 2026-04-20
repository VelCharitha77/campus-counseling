import { NextResponse, NextRequest } from 'next/server';
import mysql from 'mysql2/promise';
import pool from '@/lib/mysql-pool';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('student_id') || '1';

    const [sessions] = await pool.query(`
      SELECT 
        s.*,
        c.name as counselor_name,
        c.email as counselor_email,
        sp.name as specialization_name
      FROM SESSION s
      JOIN COUNSELOR c ON s.counselor_id = c.counselor_id
      LEFT JOIN SPECIALIZATION sp ON c.specialization_id = sp.specialization_id
      WHERE s.student_id = ?
      ORDER BY s.start_time DESC
    `, [studentId]);

    return NextResponse.json(sessions);
  } catch (error) {
    console.error('Error fetching student sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    );
  }
}
