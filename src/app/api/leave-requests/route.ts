import { NextResponse } from 'next/server';
import leaveRequests from '@/data/leaveRequests.json';

export async function GET() {
  return NextResponse.json(leaveRequests);
}
