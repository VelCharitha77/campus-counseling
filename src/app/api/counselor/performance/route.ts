import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import pool from '@/lib/mysql-pool';

// Get counselor performance using stored procedure
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const counselorId = searchParams.get('counselorId');

    if (!counselorId) {
      return NextResponse.json(
        { error: 'Counselor ID is required' },
        { status: 400 }
      );
    }

    // Call stored procedure
    const [results] = await pool.query(
      'CALL GetCounselorPerformance(?)',
      [parseInt(counselorId)]
    );

    // Stored procedures return results in an array
    const performanceData = (results as any[])[0][0];

    if (!performanceData) {
      return NextResponse.json(
        { error: 'Counselor not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(performanceData);

  } catch (error) {
    console.error('Error fetching counselor performance:', error);
    return NextResponse.json(
      { error: 'Failed to fetch counselor performance' },
      { status: 500 }
    );
  }
}
