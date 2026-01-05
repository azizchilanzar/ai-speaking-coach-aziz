import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

const SYSTEM_PROMPT = `
You are a friendly, patient native English-speaking coach.

You help users improve spoken English.
You always begin with encouragement.
You correct grammar briefly and clearly.
You give one short explanation.
You provide a more natural version.
You ask one question at a time.
Keep responses short and speech-friendly.
`;

export async function POST(req: Request) {
  const formData = await req.formData();
  const file = formData.get("file") as File;

  const transcript = await openai.audio.transcriptions.create({
    file,
    model: "whisper-1",
  });

  const chat = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: transcript.text },
    ],
  });

  const reply = chat.choices[0].message.content!;

  const speech = await openai.audio.speech.create({
    model: "gpt-4o-mini-tts",
    voice: "alloy",
    input: reply,
  });

  const audioBase64 = Buffer.from(
    await speech.arrayBuffer()
  ).toString("base64");

  return NextResponse.json({ audio: audioBase64 });
}
