import { NextResponse } from "next/server";
import { generateText } from "@/lib/gemini";
import { buildChurnPrompt } from "@/prompts/churnAnalysis";
import type { FormInput, AnalysisResult } from "@/lib/types";
import type { Plan } from "@/lib/plans";

export async function POST(request: Request) {
  try {
    const { input, plans } = (await request.json()) as {
      input: FormInput;
      plans: Plan[];
    };
    const prompt = buildChurnPrompt(input, plans);
    const text = await generateText(prompt);

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "AIからの応答を解析できませんでした" },
        { status: 500 }
      );
    }

    const result: AnalysisResult = JSON.parse(jsonMatch[0]);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Analyze error:", error);
    return NextResponse.json(
      { error: "分析中にエラーが発生しました" },
      { status: 500 }
    );
  }
}
