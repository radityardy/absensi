import { NextResponse } from 'next/server';
import swapRequests from '@/data/swapRequests.json';

export async function GET() {
  return NextResponse.json(swapRequests);
}
