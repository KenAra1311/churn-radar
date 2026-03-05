import { jsPDF } from "jspdf";
import type { AnalysisResult } from "./types";

function buildReportText(analysis: AnalysisResult, proposal: string): string {
  return `=== ChurnRadar レポート ===

【チャーンリスク分析】
リスクレベル: ${analysis.riskLevel}

リスク理由:
${analysis.reasons.map((r, i) => `  ${i + 1}. ${r}`).join("\n")}

推奨アクション:
${analysis.actions.map((a, i) => `  ${i + 1}. ${a}`).join("\n")}

【提案文】
${proposal}
`;
}

export function downloadText(analysis: AnalysisResult, proposal: string) {
  const text = buildReportText(analysis, proposal);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "churn-radar-report.txt";
  a.click();
  URL.revokeObjectURL(url);
}

async function loadJapaneseFont(doc: jsPDF) {
  const res = await fetch(
    "/NotoSansJP-Regular.ttf"
  );
  const buf = await res.arrayBuffer();
  const base64 = btoa(
    new Uint8Array(buf).reduce((s, b) => s + String.fromCharCode(b), "")
  );
  doc.addFileToVFS("NotoSansJP-Regular.ttf", base64);
  doc.addFont("NotoSansJP-Regular.ttf", "NotoSansJP", "normal");
  doc.setFont("NotoSansJP");
}

export async function downloadPdf(
  analysis: AnalysisResult,
  proposal: string
) {
  const text = buildReportText(analysis, proposal);
  const doc = new jsPDF();

  await loadJapaneseFont(doc);
  doc.setFontSize(11);

  const lines = doc.splitTextToSize(text, 170);
  let y = 20;
  const lineHeight = 7;
  const pageHeight = doc.internal.pageSize.getHeight();

  for (const line of lines) {
    if (y + lineHeight > pageHeight - 20) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, 20, y);
    y += lineHeight;
  }

  doc.save("churn-radar-report.pdf");
}
