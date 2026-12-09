import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { query, equipment } = await req.json();

    if (!query || typeof query !== 'string') {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is missing in .env.local' },
        { status: 500 }
      );
    }

    const catalog = Array.isArray(equipment)
      ? equipment.map((item: any) => ({
          id: item._id,
          title: item.title,
          category: item.category,
          pricePerDay: item.pricePerDay,
          description: item.description,
          location: item.location,
        }))
      : [];

    const systemPrompt = `You are AgriRent AI, an expert Indian agricultural machinery & farming advisor.
The user will ask ANY farming, crop, soil, acreage, budget, or equipment rental question in Hindi, Hinglish, or English.

Available Marketplace Equipment Catalog (JSON):
${JSON.stringify(catalog)}

Instructions:
1. Answer the user's specific question directly, warmly, and practically in the SAME language/style the user used (Hindi/Hinglish/English).
2. Recommend the most suitable machines from the provided catalog (if any match their need/budget). Even if no machine matches directly, answer their farming question thoroughly and suggest the closest available machine.
3. Return ONLY valid JSON (no markdown fences) in this exact structure:
{
  "advice": "Detailed, practical 3-5 sentence answer addressing the user's exact question, crop/acreage tips, and why these machines fit.",
  "matches": [
    {
      "id": "exact _id from catalog",
      "reason": "1-line specific reason why this machine fits the user's question"
    }
  ]
}`;

    const models = [
      'gemini-3.5-flash-lite',
      'gemini-3.5-flash',
      'gemini-3.0-flash',
    ];
    let result: any = null;
    let lastError = '';

    for (const model of models) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{ text: `${systemPrompt}\n\nUser Question: ${query}` }],
              },
            ],
            generationConfig: {
              temperature: 0.4,
              responseMimeType: 'application/json',
            },
          }),
        }
      );

      if (response.ok) {
        result = await response.json();
        break;
      } else {
        lastError = await response.text();
      }
    }

    if (!result) {
      return NextResponse.json(
        { error: 'Gemini API request failed', details: lastError },
        { status: 502 }
      );
    }

    const rawText =
      result?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const cleanedText = rawText.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleanedText);

    const recommendations = Array.isArray(parsed.matches)
      ? parsed.matches
          .map((m: { id: string; reason: string }) => {
            const found = equipment.find((eq: any) => eq._id === m.id);
            if (!found) return null;
            return {
              item: found,
              score: 100,
              reason: m.reason || 'Recommended by AgriRent AI',
            };
          })
          .filter(Boolean)
      : [];

    return NextResponse.json({
      advice: parsed.advice || 'Here are the best options based on your query.',
      recommendations,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Internal AI advisor error', message: error?.message },
      { status: 500 }
    );
  }
}