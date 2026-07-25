"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import ReactMarkdown from "react-markdown";

export default function ReportPage() {
  const { id } = useParams();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/report?id=${id}`)
      .then((r) => r.json())
      .then((data) => {
        setReport(data.error ? null : data);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F5F3EF] flex items-center justify-center" style={{ fontFamily: "'Inter', sans-serif" }}>
        <p className="text-sm text-[#aaa]">Loading report...</p>
      </main>
    );
  }

  if (!report) {
    return (
      <main className="min-h-screen bg-[#F5F3EF] flex items-center justify-center" style={{ fontFamily: "'Inter', sans-serif" }}>
        <div className="text-center">
          <p className="text-sm text-[#aaa] mb-2">Report not found</p>
          <a href="/" className="text-sm text-[#C87533] hover:underline">← Back to CostMind</a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F3EF]" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="max-w-2xl mx-auto px-6 py-16">

        <div className="mb-10">
          <a href="/" className="text-xs text-[#aaa] hover:text-[#111] transition-colors">← CostMindAI</a>
          <h1 className="text-2xl font-semibold text-[#111110] mt-4 mb-1 tracking-tight" style={{ letterSpacing: "-0.3px" }}>
            Cost Analysis Report
          </h1>
          <p className="text-sm text-[#888] font-light">
            {new Date(report.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>

        <div className="flex gap-2 mb-8 flex-wrap">
          <span className="text-xs bg-[#FDF0E4] text-[#C87533] px-3 py-1 rounded-full" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            {report.tokens} tokens
          </span>
          <span className="text-xs bg-[#EEF4FD] text-[#3B7DD8] px-3 py-1 rounded-full" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
            ${parseFloat(report.cost).toFixed(6)}
          </span>
          <span className="text-xs bg-white border border-[#E5E2DC] text-[#888] px-3 py-1 rounded-full">
            {report.tool}
          </span>
        </div>

        <div className="bg-white border border-[#E5E2DC] rounded-2xl p-5 mb-5">
          <p className="text-xs text-[#aaa] uppercase tracking-widest mb-3">Original prompt</p>
          <p className="text-sm text-[#444] leading-relaxed font-light">{report.prompt}</p>
        </div>

        <div className="bg-white border border-[#E5E2DC] rounded-2xl p-5">
          <p className="text-xs text-[#aaa] uppercase tracking-widest mb-4">Analysis</p>
          <div className="text-sm">
            <ReactMarkdown
              components={{
                h1: ({ children }) => <h1 className="text-base font-semibold mb-2 text-[#111110]">{children}</h1>,
                h2: ({ children }) => <h2 className="text-sm font-semibold mb-1.5 mt-3 text-[#111110]">{children}</h2>,
                p:  ({ children }) => <p className="mb-3 text-[#444] leading-relaxed">{children}</p>,
                ul: ({ children }) => <ul className="list-disc list-inside mb-3 space-y-1 text-[#555]">{children}</ul>,
                li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                strong: ({ children }) => <strong className="text-[#111110] font-semibold">{children}</strong>,
                blockquote: ({ children }) => (
                  <blockquote className="border-l-2 border-[#C87533] pl-4 my-3 text-[#666] italic bg-[#FDF6EE] py-2 pr-3 rounded-r-lg">{children}</blockquote>
                ),
              }}
            >
              {report.result}
            </ReactMarkdown>
          </div>
        </div>

        <div className="mt-10 text-center">
  <p className="text-sm text-[#888] mb-3 font-light">Want to optimize your own prompts?</p>
  <div className="flex gap-3 justify-center flex-wrap">
    <a href="/dashboard" className="text-sm font-semibold bg-[#111110] text-white rounded-lg px-6 py-2.5 hover:bg-[#333] transition-colors">
      Try CostMind free →
    </a>
    <button
      onClick={() => window.print()}
      className="text-sm font-medium text-[#666] border border-[#E5E2DC] bg-white rounded-lg px-6 py-2.5 hover:border-[#999] transition-colors"
    >
      Download PDF
    </button>
  </div>
</div>
</div>
</main>
  );
}
 