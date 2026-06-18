import { NextRequest, NextResponse } from 'next/server';
import { checkFeedbackVagueness } from '@/lib/grok';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await checkFeedbackVagueness(body.fields);
    return NextResponse.json(result);
  } catch (e) {
    // On AI failure, don't block submission — return valid
    return NextResponse.json({ valid: true, issues: [] });
  }
}
