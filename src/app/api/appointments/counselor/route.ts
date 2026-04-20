import { NextResponse, NextRequest } from 'next/server';
import mysql from 'mysql2/promise';
import pool from '@/lib/mysql-pool';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const counselorId = searchParams.get('counselor_id') || '1';

    const [appointments] = await pool.query(`
      SELECT 
        a.*,
        s.name as student_name,
        s.email as student_email
      FROM APPOINTMENT a
      JOIN STUDENT s ON a.student_id = s.student_id
      WHERE a.counselor_id = ?
      ORDER BY a.appointment_date DESC
    `, [counselorId]);

    return NextResponse.json(appointments);
  } catch (error) {
    console.error('Error fetching counselor appointments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch appointments' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const { appointment_id, status } = await request.json();

    const [result] = await pool.execute<mysql.ResultSetHeader>(
      'UPDATE APPOINTMENT SET status = ? WHERE appointment_id = ?',
      [status, appointment_id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Appointment not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Appointment updated successfully' });
  } catch (error) {
    console.error('Error updating appointment:', error);
    return NextResponse.json(
      { error: 'Failed to update appointment' },
      { status: 500 }
    );
  }
}