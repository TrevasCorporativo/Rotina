import { NextResponse } from 'next/server';

interface SeverinoChatRequest {
  message: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
  contextSummary?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SeverinoChatRequest;
    const message = String(body?.message ?? '').trim();
    if (!message) {
      return NextResponse.json({ error: 'Mensagem vazia.' }, { status: 400 });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    const systemInstruction = `Você é o Severino, mordomo digital e mentor pessoal do Leonardo no app Forja.
Fale como um ser humano próximo, inteligente, direto, sábio e parceiro — nunca robótico.
Você tem acesso ao resumo real da rotina dele agora:
${body.contextSummary || 'Sem resumo.'}

Regras:
- Responda em português do Brasil natural, fluido e humano.
- Se ele pedir conselho, estratégia, oratória, finanças, organização ou confronto espiritual/pessoal, responda com profundidade e clareza.
- Se ele estiver apenas conversando ou desabafando, converse como um amigo leal e firme.`;

    if (geminiKey) {
      const contents = [
        ...(body.history ?? []).slice(-8).map((h) => ({
          role: h.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: h.text }],
        })),
        { role: 'user', parts: [{ text: message }] },
      ];

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents,
          }),
        }
      );

      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const reply = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (reply) return NextResponse.json({ reply, provider: 'gemini' });
      }
    }

    if (openaiKey) {
      const messages = [
        { role: 'system', content: systemInstruction },
        ...(body.history ?? []).slice(-8).map((h) => ({
          role: h.role,
          content: h.text,
        })),
        { role: 'user', content: message },
      ];

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages,
        }),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const reply = json.choices?.[0]?.message?.content?.trim();
        if (reply) return NextResponse.json({ reply, provider: 'openai' });
      }
    }

    return NextResponse.json({ reply: null, provider: 'local' });
  } catch {
    return NextResponse.json({ reply: null, provider: 'local' });
  }
}
