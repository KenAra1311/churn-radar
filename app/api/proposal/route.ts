import { NextResponse } from "next/server";
import { generateText } from "@/lib/gemini";
import { buildProposalPrompt } from "@/prompts/proposalDraft";
import type { FormInput, AnalysisResult } from "@/lib/types";
import type { Plan } from "@/lib/plans";

export async function POST(request: Request) {
  try {
    const { input, analysis, purpose, plans } = (await request.json()) as {
      input: FormInput;
      analysis: AnalysisResult;
      purpose: string;
      plans: Plan[];
    };

    const prompt = buildProposalPrompt(input, analysis, purpose, plans);
    const proposal = await generateText(prompt);

    return NextResponse.json({ proposal });
  } catch (error) {
    console.error("Proposal error:", error);
    return NextResponse.json(
      { error: "提案文の生成中にエラーが発生しました" },
      { status: 500 }
    );
  }
}
