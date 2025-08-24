import { NextResponse } from 'next/server';
import attendanceLogs from '@/data/attendanceLogs.json';

export async function GET() {
  return NextResponse.json(attendanceLogs);
}
