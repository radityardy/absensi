import { NextResponse } from 'next/server';
import schedules from '@/data/shiftSchedules.json';

export async function GET() {
  return NextResponse.json(schedules);
}
