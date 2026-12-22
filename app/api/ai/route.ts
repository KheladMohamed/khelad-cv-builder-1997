import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const schema = z.object({
  task: z.enum(["improve", "summary", "experience", "keywords"]),
  language: z.enum(["ar", "en"]),
  text: z.string().min(1).max(12000),
  jobDescription: z.string().max(12000).optional()
});

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    const key = process.env.GEMINI_API_KEY;
    if (!key) return NextResponse.json({ error: "AI is not configured. Add GEMINI_API_KEY to your environment." }, { status: 503 });
    const { task, language, text, jobDescription } = parsed.data;
    const ai = new GoogleGenAI({ apiKey: key });
    const lang = language === "ar" ? "professional Arabic" : "professional English";
    const instruction = task === "keywords"
      ? "Analyze the supplied CV text and job description. Return relevant keywords the candidate can truthfully substantiate, missing keyword opportunities, and practical suggestions. Do not claim the candidate has skills not present in the CV."
      : task === "summary"
      ? "Rewrite the supplied professional summary to be concise, specific, and recruiter-friendly."
      : task === "experience"
      ? "Improve the supplied work experience descriptions using strong action verbs and clear impact. Do not invent metrics, responsibilities, employers, or achievements."
      : "Review and improve the supplied CV text for grammar, clarity, consistency, professional tone, and ATS readability. Do not invent facts.";
    const prompt = `You are an expert CV editor. Respond in ${lang}. ${instruction}\nPreserve every factual claim. If information is missing, flag it instead of inventing it.\n\nCV TEXT:\n${text}\n\nJOB DESCRIPTION:\n${jobDescription || "Not provided"}\n\nReturn clear structured Markdown with: Suggested version, What changed, and Questions / missing details (if any).`;
    const result = await ai.models.generateContent({ model: process.env.GEMINI_MODEL || "gemini-2.5-flash", contents: prompt });
    return NextResponse.json({ result: result.text || "No suggestions returned." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI request failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}