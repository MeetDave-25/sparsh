import { NextResponse } from 'next/server';
import { getContent } from '@/lib/siteContent';
import { answerQuestion, buildKnowledgeBase } from '@/lib/chatbot';

const MAX_MESSAGE_LENGTH = 300;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = String(body?.message ?? '').slice(0, MAX_MESSAGE_LENGTH);
    if (!message.trim()) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const [faq, site] = await Promise.all([getContent('faq'), getContent('site')]);
    const kb = buildKnowledgeBase(faq, site);
    const reply = answerQuestion(message, kb, site);

    return NextResponse.json(reply);
  } catch (error) {
    console.error('Chatbot failed to answer', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
