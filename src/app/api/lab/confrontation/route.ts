import { NextResponse } from 'next/server';

const PILLARS = [
  'Graça & Temor',
  'Homem & Caráter',
  'Família & Honra',
  'Verdade Crua',
] as const;

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      trackTitle?: string;
      streakDays?: number;
    };

    const geminiKey = process.env.GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;
    const pillar = PILLARS[Math.floor(Math.random() * PILLARS.length)];
    const trackTitle = body.trackTitle || 'Pureza & Olhos';
    const streakDays = typeof body.streakDays === 'number' ? body.streakDays : 0;

    const prompt = `Gere UM confronto espiritual e masculino inédito, direto, pesado e sem passar a mão na cabeça, para um homem cristão solteiro (NUNCA mencione esposa ou casamento).
Contexto: ele está lutando na área "${trackTitle}" e está com ${streakDays} dia(s) limpo(s).
Pilar sorteado: "${pillar}".
Responda APENAS um JSON válido neste formato exato, sem markdown:
{"pillar":"${pillar}","title":"Título curto e forte (máx 8 palavras)","message":"Mensagem direta de 2 a 4 frases confrontando a desculpa, o tédio, o secreto ou a falta de domínio próprio.","verse":"Livro Cap:Ver — Texto curto do versículo (opcional, ou string vazia)"}`;

    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 1.0,
              maxOutputTokens: 350,
              responseMimeType: 'application/json',
            },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw);
          return NextResponse.json({
            id: `ai-${Date.now()}`,
            pillar: parsed.pillar || pillar,
            title: parsed.title,
            message: parsed.message,
            verse: parsed.verse || undefined,
          });
        }
      }
    }

    if (openaiKey) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 1.0,
          max_tokens: 350,
          response_format: { type: 'json_object' },
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw);
          return NextResponse.json({
            id: `ai-${Date.now()}`,
            pillar: parsed.pillar || pillar,
            title: parsed.title,
            message: parsed.message,
            verse: parsed.verse || undefined,
          });
        }
      }
    }

    return NextResponse.json({ fallback: true }, { status: 200 });
  } catch {
    return NextResponse.json({ fallback: true }, { status: 200 });
  }
}
