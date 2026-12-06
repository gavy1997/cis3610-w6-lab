import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const resourceSchema = z.object({
  title: z.string().min(2),
  category: z.enum(['docs', 'tool', 'guide', 'article']),
  url: z.string().url(),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = resourceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  return NextResponse.json({ data: parsed.data }, { status: 201 });
}