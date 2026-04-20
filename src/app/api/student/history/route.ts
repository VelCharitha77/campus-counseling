import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import pool from '@/lib/mysql-pool';

// Get student appointment history using stored procedure
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');

    if (!studentId) {
      return NextResponse.json(
        { error: 'Student ID is required' },
        { status: 400 }
      );
    }

    // Call stored procedure
    const [results] = await pool.query(
      'CALL GetStudentHistory(?)',
      [parseInt(studentId)]
    );

    // Stored procedures return results in an array
    const historyData = (results as any[])[0];

    return NextResponse.json(historyData);

  } catch (error) {
    console.error('Error fetching student history:', error);
    return NextResponse.json(
      { error: 'Failed to fetch student history' },
      { status: 500 }
    );
  }
}
