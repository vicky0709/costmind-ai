"use client";

import { useState, useEffect } from "react";
import { useUser, UserButton } from "@clerk/nextjs";
import ReactMarkdown from "react-markdown";
import Link from "next/link";

type Tab = "optimizer" | "comparison" | "tracker" | "estimator";

interface Run {
  id: number;
  prompt: string;
  tokens: number;
  cost: string;
  model: string;
  tool: string;
  timestamp: string;
}

interface DBRun {
  id: number;
  prompt: string;
  tokens: number;
  cost: number;
  model: string;
  tool: string;
  created_at: string;
}

interface Currency {
  code: string;
  symbol: string;
  rate: number;
}

const CURRENCIES: Currency[] = [
  { code: "USD", symbol: "$",   rate: 1     },
  { code: "INR", symbol: "₹",   rate: 84.5  },
  { code: "EUR", symbol: "€",   rate: 0.92  },
  { code: "GBP", symbol: "£",   rate: 0.79  },
  { code: "JPY", symbol: "¥",   rate: 149.5 },
  { code: "AED", symbol: "د.إ", rate: 3.67  },
];

const MODELS = [
  { id: "gpt4o",    name: "GPT-4o",            input: 0.005,   output: 0.015,   quality: 97 },
  { id: "gpt4mini", name: "GPT-4o mini",       input: 0.00015, output: 0.0006,  quality: 82 },
  { id: "gemini",   name: "Gemini 1.5 Pro",    input: 0.00125, output: 0.005,   quality: 90 },
  { id: "claude",   name: "Claude 3.5 Sonnet", input: 0.003,   output: 0.015,   quality: 95 },
  { id: "llama",    name: "Llama 3 70B",       input: 0.00059, output: 0.00079, quality: 78 },
];

function formatCost(usd: number, currency: Currency, decimals = 4): string {
  const converted = usd * currency.rate;
  const d = currency.code === "JPY" ? 2 : decimals;
  return `${currency.symbol}${converted.toFixed(d)}`;
}

function MD({ children }: { children: string }) {
  return (
    <ReactMarkdown
      components={{
        h1: ({ children }) => <h1 className="text-base font-semibold mb-2 text-[#111110]">{children}</h1>,
        h2: ({ children }) => <h2 className="text-sm font-semibold mb-1.5 mt-3 text-[#111110]">{children}</h2>,
        p:  ({ children }) => <p className="mb-3 text-[#444] leading-relaxed text-sm">{children}</p>,
        ul: ({ children }) => <ul className="list-disc list-inside mb-3 space-y-1 text-[#555]">{children}</ul>,
        li: ({ children }) => <li className="leading-relaxed text-sm">{children}</li>,
        strong: ({ children }) => <strong className="text-[#111110] font-semibold">{children}</strong>,
        blockquote: ({ children }) => (
          <blockquote className="border-l-2 border-[#C87533] pl-4 my-3 text-[#666] italic text-sm bg-[#FDF6EE] py-2 pr-3 rounded-r-lg">{children}</blockquote>
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-[#E5E2DC] rounded-2xl overflow-hidden ${className}`}>
      {children}
    </div>
  );
}

function CardHeader({ label, right }: { label: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5E2DC] bg-[#FAFAF8]">
      <span className="text-xs text-[#aaa] uppercase tracking-widest">{label}</span>
      {right}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useUser();
  const [tab, setTab]                   = useState<Tab>("optimizer");
  const [runs, setRuns]                 = useState<Run[]>([]);
  const [runId, setRunId]               = useState(1);
  const [currency, setCurrency]         = useState<Currency>(CURRENCIES[1]);
  const [showCurrency, setShowCurrency] = useState(false);
  const [showSidebar, setShowSidebar]   = useState(false);
  const [dbRuns, setDbRuns]             = useState<DBRun[]>([]);
  const [usageTokens, setUsageTokens]   = useState(0);

  const fetchHistory = async () => {
    const res  = await fetch("/api/history");
    const data = await res.json();
    if (data.runs) setDbRuns(data.runs);
    if (data.tokensUsed) setUsageTokens(data.tokensUsed);
  };

  useEffect(() => {
    if (!user) return;
    fetchHistory();
  }, [user]);

  const logRun = (run: Omit<Run, "id" | "timestamp">) => {
    setRuns((prev) => [{ ...run, id: runId, timestamp: new Date().toLocaleTimeString() }, ...prev]);
    setRunId((n) => n + 1);
    setTimeout(fetchHistory, 1500);
  };

  const sessionTokens  = runs.reduce((a, r) => a + r.tokens, 0);
  const sessionCostUSD = runs.reduce((a, r) => a + parseFloat(r.cost), 0);
  const usagePct       = Math.min((usageTokens / 500000) * 100, 100);

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "optimizer",  label: "Prompt Optimizer", icon: "✦" },
    { id: "comparison", label: "Model Comparison", icon: "⇄" },
    { id: "tracker",    label: "Token Tracker",    icon: "↗" },
    { id: "estimator",  label: "Spend Estimator",  icon: "◎" },
  ];

  const sidebarContent = (
    <>
      <div className="px-5 py-5 border-b border-[#E5E2DC] flex items-center justify-between">
        <span className="text-sm font-semibold tracking-tight">CostMind<span className="text-[#C87533]">AI</span></span>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xs text-[#aaa] hover:text-[#111] transition-colors">← Home</Link>
          <button
            className="md:hidden text-[#aaa] hover:text-[#111] transition-colors text-base"
            onClick={() => setShowSidebar(false)}
          >
            ✕
          </button>
        </div>
      </div>

      <nav className="flex flex-col gap-0.5 p-3 flex-1">
        <p className="text-xs text-[#aaa] uppercase tracking-widest px-3 py-2">Tools</p>
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => { setTab(t.id); setShowSidebar(false); }}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors text-sm ${
              tab === t.id
                ? "bg-[#F5F3EF] text-[#111110] font-medium border border-[#E5E2DC]"
                : "text-[#888] hover:text-[#111110] hover:bg-[#F5F3EF]"
            }`}
          >
            <span className={`text-xs ${tab === t.id ? "text-[#C87533]" : "text-[#bbb]"}`}>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>

      <div className="p-3 space-y-3 border-t border-[#E5E2DC]">
        <div className="bg-[#F5F3EF] border border-[#E5E2DC] rounded-xl p-3">
          <p className="text-xs text-[#aaa] uppercase tracking-widest mb-2">Monthly usage</p>
          <div className="h-1 bg-[#E5E2DC] rounded-full mb-2">
            <div className="h-full rounded-full transition-all" style={{ width: `${usagePct}%`, background: usagePct > 80 ? "#DC2626" : "#C87533" }} />
          </div>
          <div className="flex justify-between text-xs text-[#aaa]">
            <span>{usageTokens.toLocaleString()} tok</span>
            <span>500k</span>
          </div>
        </div>

        <div className="bg-[#F5F3EF] border border-[#E5E2DC] rounded-xl p-3">
          <p className="text-xs text-[#aaa] uppercase tracking-widest mb-2">Session</p>
          <div className="space-y-1.5">
            {[
              { label: "Runs",   val: runs.length.toString() },
              { label: "Tokens", val: sessionTokens.toLocaleString() },
              { label: "Cost",   val: formatCost(sessionCostUSD, currency, 4), accent: true },
            ].map((s) => (
              <div key={s.label} className="flex justify-between text-xs">
                <span className="text-[#aaa]">{s.label}</span>
                <span className={`font-mono ${s.accent ? "text-[#C87533]" : "text-[#333]"}`}>{s.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F3EF] text-[#111110]" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* Mobile overlay */}
      {showSidebar && (
        <div
          className="fixed inset-0 bg-black/30 z-40 md:hidden"
          onClick={() => setShowSidebar(false)}
        />
      )}

      {/* Sidebar — fixed on mobile, static on desktop */}
      <div className={`
        fixed md:static inset-y-0 left-0 z-50
        w-56 min-w-[14rem] border-r border-[#E5E2DC] flex flex-col bg-white
        transition-transform duration-200
        ${showSidebar ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>
        {sidebarContent}
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top bar */}
        <div className="border-b border-[#E5E2DC] bg-white px-4 md:px-8 py-3.5 flex items-center justify-between">

          {/* Hamburger — mobile only */}
          <button
            className="md:hidden text-[#666] hover:text-[#111] transition-colors p-1"
            onClick={() => setShowSidebar(true)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>

          {/* Tabs — desktop only */}
          <div className="hidden md:flex gap-0.5 bg-[#F5F3EF] rounded-lg p-1 border border-[#E5E2DC]">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`text-xs px-3 py-1.5 rounded-md transition-colors ${
                  tab === t.id
                    ? "bg-white text-[#111110] font-medium shadow-sm border border-[#E5E2DC]"
                    : "text-[#999] hover:text-[#111110]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Current tab label — mobile only */}
          <span className="md:hidden text-sm font-semibold text-[#111110]">
            {tabs.find((t) => t.id === tab)?.label}
          </span>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setShowCurrency(!showCurrency)}
                className="flex items-center gap-1.5 text-xs text-[#666] hover:text-[#111] bg-[#F5F3EF] border border-[#E5E2DC] rounded-lg px-3 py-1.5 transition-colors"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                <span>{currency.symbol}</span>
                <span className="hidden sm:inline">{currency.code}</span>
                <span className="text-[#ccc]">▾</span>
              </button>
              {showCurrency && (
                <div className="absolute right-0 top-full mt-1 bg-white border border-[#E5E2DC] rounded-xl overflow-hidden z-50 min-w-[110px] shadow-lg">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c.code}
                      onClick={() => { setCurrency(c); setShowCurrency(false); }}
                      className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-left hover:bg-[#F5F3EF] transition-colors ${
                        currency.code === c.code ? "text-[#C87533] font-medium" : "text-[#666]"
                      }`}
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      <span>{c.symbol}</span>
                      <span>{c.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <UserButton />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8">
          {tab === "optimizer"  && <PromptOptimizer logRun={logRun} currency={currency} />}
          {tab === "comparison" && <ModelComparison logRun={logRun} currency={currency} />}
          {tab === "tracker"    && <TokenTracker sessionRuns={runs} dbRuns={dbRuns} currency={currency} />}
          {tab === "estimator"  && <SpendEstimator currency={currency} />}
        </div>

        {/* Mobile bottom tab bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E5E2DC] md:hidden z-30">
          <div className="grid grid-cols-4">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex flex-col items-center gap-1 py-3 text-xs transition-colors ${
                  tab === t.id ? "text-[#C87533]" : "text-[#999]"
                }`}
              >
                <span className="text-base">{t.icon}</span>
                <span className="text-[10px]">{t.label.split(" ")[0]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PromptOptimizer({ logRun, currency }: { logRun: (r: Omit<Run, "id" | "timestamp">) => void; currency: Currency }) {
  const [input, setInput]     = useState("");
  const [result, setResult]   = useState("");
  const [tokens, setTokens]   = useState<number | null>(null);
  const [costUSD, setCostUSD] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [mode, setMode]       = useState<"prompt" | "cost">("prompt");

  const tokenCount = Math.ceil(input.length / 4);

  const handleAnalyze = async () => {
    if (!input.trim() || loading) return;
    setLoading(true);
    setResult("");
    setError("");
    try {
      const res  = await fetch("/api/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input, mode }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      setResult(data.result || "");
      setTokens(data.tokens ?? null);
      setCostUSD(data.cost ? parseFloat(data.cost) : null);
      logRun({
        prompt: input.slice(0, 60),
        tokens: data.tokens ?? 0,
        cost: data.cost ?? "0",
        model: data.model ?? "gemma-4-31b-it",
        tool: mode === "prompt" ? "Prompt Optimizer" : "Cost Advisor",
      });
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h2 className="text-xl font-semibold mb-1 tracking-tight" style={{ letterSpacing: "-0.3px" }}>Prompt Optimizer</h2>
        <p className="text-sm text-[#888] font-light">Identify token waste and get a tighter, cheaper rewrite.</p>
      </div>

      <div className="flex gap-2">
        {(["prompt", "cost"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`text-xs px-4 py-1.5 rounded-lg font-medium transition-colors border ${
              mode === m ? "bg-[#111110] text-white border-[#111110]" : "bg-white text-[#666] border-[#E5E2DC] hover:text-[#111]"
            }`}
          >
            {m === "prompt" ? "Prompt Optimizer" : "Cost Advisor"}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader label={mode === "prompt" ? "Paste your prompt" : "Describe your cost structure"} />
        <textarea
          className="w-full bg-transparent outline-none resize-none text-sm text-[#111110] px-5 py-4 placeholder:text-[#ccc] leading-relaxed font-light"
          rows={4}
          placeholder={mode === "prompt" ? "Paste any LLM prompt to optimize it for token efficiency..." : "e.g. My manufacturing cost is ₹50/unit including raw materials and labor. How can I reduce it?"}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <div className="flex items-center justify-between px-5 py-3 border-t border-[#E5E2DC] bg-[#FAFAF8]">
          <span className="text-xs text-[#ccc]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>~{tokenCount} tokens</span>
          <button
            onClick={handleAnalyze}
            disabled={loading || !input.trim()}
            className="text-xs font-semibold bg-[#111110] text-white rounded-lg px-5 py-1.5 disabled:opacity-30 hover:bg-[#333] transition-colors"
          >
            {loading ? "Analyzing..." : "Analyze →"}
          </button>
        </div>
      </Card>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-3">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {(loading || result) && !error && (
        <Card>
          <CardHeader
            label="Insights"
            right={tokens && costUSD !== null ? (
              <div className="flex gap-2">
                <span className="text-xs bg-[#FDF0E4] text-[#C87533] px-2.5 py-0.5 rounded-full" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{tokens} tokens</span>
                <span className="text-xs bg-[#EEF4FD] text-[#3B7DD8] px-2.5 py-0.5 rounded-full" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{formatCost(costUSD, currency, 4)}</span>
              </div>
            ) : null}
          />
          <div className="px-5 py-5 text-sm">
            {loading ? <p className="text-[#ccc] italic text-sm">Analyzing your prompt...</p> : <MD>{result}</MD>}
          </div>
        </Card>
      )}

      {result && !loading && (
        <ShareButton
          prompt={input}
          result={result}
          tokens={tokens ?? 0}
          cost={costUSD ?? 0}
          model="gemma-4-31b-it"
          tool={mode === "prompt" ? "Prompt Optimizer" : "Cost Advisor"}
        />
      )}
    </div>
  );
}

function ModelComparison({ logRun, currency }: { logRun: (r: Omit<Run, "id" | "timestamp">) => void; currency: Currency }) {
  const [prompt, setPrompt]       = useState("");
  const [outputLen, setOutputLen] = useState(500);
  const [selected, setSelected]   = useState<string[]>(["gpt4o", "gemini", "claude"]);
  const [results, setResults]     = useState<{ id: string; inputCost: number; outputCost: number; total: number; efficiency: number }[]>([]);
  const [ran, setRan]             = useState(false);

  const toggleModel = (id: string) =>
    setSelected((prev) => prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]);

  const handleCompare = () => {
    const inputTokens = Math.ceil(prompt.length / 4) || 100;
    const res = MODELS.filter((m) => selected.includes(m.id)).map((m) => {
      const inputCost  = (inputTokens / 1000) * m.input;
      const outputCost = (outputLen   / 1000) * m.output;
      return { id: m.id, inputCost, outputCost, total: inputCost + outputCost, quality: m.quality };
    });
    res.sort((a, b) => a.total - b.total);

    const minCost    = res[0].total;
    const maxQuality = Math.max(...res.map((r) => r.quality));
    const scored     = res.map((r) => ({
      ...r,
      efficiency: Math.round((minCost / r.total) * 50 + (r.quality / maxQuality) * 50),
    }));

    setResults(scored);
    setRan(true);
    scored.forEach((r) => {
      const model = MODELS.find((m) => m.id === r.id)!;
      logRun({ prompt: prompt.slice(0, 60) || "Model comparison", tokens: Math.ceil(prompt.length / 4) + outputLen, cost: r.total.toFixed(6), model: model.name, tool: "Model Comparison" });
    });
  };

  const cheapest = results[0]?.id;

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h2 className="text-xl font-semibold mb-1 tracking-tight" style={{ letterSpacing: "-0.3px" }}>Model Comparison</h2>
        <p className="text-sm text-[#888] font-light">Compare cost and efficiency across models for your exact use case.</p>
      </div>

      <Card>
        <CardHeader label="Your prompt" />
        <textarea
          className="w-full bg-transparent outline-none resize-none text-sm text-[#111110] px-5 py-4 placeholder:text-[#ccc] leading-relaxed font-light"
          rows={3}
          placeholder="Paste your prompt here to estimate input token cost..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
        <div className="px-5 py-3 border-t border-[#E5E2DC] bg-[#FAFAF8]">
          <span className="text-xs text-[#ccc]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>~{Math.ceil(prompt.length / 4)} input tokens</span>
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-[#aaa] uppercase tracking-widest">Expected output length</p>
          <span className="text-xs text-[#C87533]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{outputLen} tokens</span>
        </div>
        <input type="range" min={50} max={4000} step={50} value={outputLen} onChange={(e) => setOutputLen(Number(e.target.value))} className="w-full accent-[#C87533]" />
        <div className="flex justify-between text-xs text-[#ccc] mt-1.5">
          <span>50</span><span>Short</span><span>Long</span><span>4000</span>
        </div>
      </Card>

      <Card className="p-5">
        <p className="text-xs text-[#aaa] uppercase tracking-widest mb-3">Select models</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {MODELS.map((m) => (
            <button
              key={m.id}
              onClick={() => toggleModel(m.id)}
              className={`text-xs px-3 py-2.5 rounded-xl border text-left transition-colors ${
                selected.includes(m.id) ? "border-[#C87533] bg-[#FDF6EE] text-[#C87533]" : "border-[#E5E2DC] text-[#888] hover:text-[#111] hover:border-[#ccc]"
              }`}
            >
              <span className="block font-medium mb-0.5">{m.name}</span>
              <span className="text-[#bbb]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{formatCost(m.input, currency, 5)}/1k</span>
            </button>
          ))}
        </div>
      </Card>

      <button onClick={handleCompare} disabled={selected.length === 0} className="text-sm font-semibold bg-[#111110] text-white rounded-xl px-7 py-2.5 disabled:opacity-30 hover:bg-[#333] transition-colors">
        Compare →
      </button>

      {ran && results.length > 0 && (
        <Card>
          <CardHeader label="Cost & efficiency" right={<span className="text-xs text-[#ccc]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>per call · {currency.code}</span>} />
          <div className="divide-y divide-[#F0EDE8]">
            {results.map((r) => {
              const model      = MODELS.find((m) => m.id === r.id)!;
              const isCheapest = r.id === cheapest;
              const effColor   = r.efficiency >= 80 ? { bg: "#EEF8F4", text: "#2A9D6F" } : r.efficiency >= 60 ? { bg: "#FDF6EE", text: "#C87533" } : { bg: "#FEF2F2", text: "#DC2626" };
              return (
                <div key={r.id} className={`flex flex-col sm:flex-row sm:items-center sm:justify-between px-5 py-4 gap-2 ${isCheapest ? "bg-[#FDF6EE]" : ""}`}>
                  <div className="flex items-center gap-3">
                    {isCheapest && <span className="text-xs bg-[#FDE8CC] text-[#C87533] px-2 py-0.5 rounded-full font-medium">cheapest</span>}
                    <span className="text-sm text-[#111110] font-medium">{model.name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs flex-wrap" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                    <span className="text-[#bbb]">in {formatCost(r.inputCost, currency, 4)}</span>
                    <span className="text-[#bbb]">out {formatCost(r.outputCost, currency, 4)}</span>
                    <span className={`font-semibold ${isCheapest ? "text-[#C87533]" : "text-[#111110]"}`}>{formatCost(r.total, currency, 4)}</span>
                    <span className="px-2 py-0.5 rounded-full font-medium" style={{ background: effColor.bg, color: effColor.text }}>{r.efficiency}/100</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="px-5 py-3 border-t border-[#E5E2DC] bg-[#FAFAF8]">
            <p className="text-xs text-[#bbb]">Efficiency = cost savings + output quality. Costs per single call in {currency.code}.</p>
          </div>
        </Card>
      )}
    </div>
  );
}

function TokenTracker({ sessionRuns, dbRuns, currency }: { sessionRuns: Run[]; dbRuns: DBRun[]; currency: Currency }) {
  const [view, setView] = useState<"session" | "history">("session");

  const sessionTokens  = sessionRuns.reduce((a, r) => a + r.tokens, 0);
  const sessionCostUSD = sessionRuns.reduce((a, r) => a + parseFloat(r.cost), 0);
  const sessionAvg     = sessionRuns.length ? Math.round(sessionTokens / sessionRuns.length) : 0;

  const historyTokens  = dbRuns.reduce((a, r) => a + r.tokens, 0);
  const historyCostUSD = dbRuns.reduce((a, r) => a + r.cost, 0);
  const historyAvg     = dbRuns.length ? Math.round(historyTokens / dbRuns.length) : 0;

  const isSession    = view === "session";
  const totalTokens  = isSession ? sessionTokens  : historyTokens;
  const totalCostUSD = isSession ? sessionCostUSD : historyCostUSD;
  const avgTokens    = isSession ? sessionAvg     : historyAvg;

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-semibold mb-1 tracking-tight" style={{ letterSpacing: "-0.3px" }}>Token Tracker</h2>
          <p className="text-sm text-[#888] font-light">{isSession ? "Runs from this session." : "Your full run history from Supabase."}</p>
        </div>
        <div className="flex gap-0.5 bg-[#F5F3EF] rounded-lg p-1 border border-[#E5E2DC]">
          {(["session", "history"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`text-xs px-3 py-1.5 rounded-md transition-colors ${view === v ? "bg-white text-[#111110] font-medium shadow-sm border border-[#E5E2DC]" : "text-[#999] hover:text-[#111110]"}`}
            >
              {v === "session" ? "Session" : "All history"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total tokens",                  val: totalTokens.toLocaleString() },
          { label: `Total cost (${currency.code})`, val: formatCost(totalCostUSD, currency, 4), accent: true },
          { label: "Avg per run",                   val: avgTokens.toLocaleString() },
        ].map((s) => (
          <div key={s.label} className="bg-white border border-[#E5E2DC] rounded-2xl p-4">
            <p className="text-xs text-[#aaa] mb-2">{s.label}</p>
            <p className={`text-xl md:text-2xl font-semibold tracking-tight ${s.accent ? "text-[#C87533]" : "text-[#111110]"}`} style={{ letterSpacing: "-0.5px", fontFamily: "'JetBrains Mono', monospace" }}>
              {s.val}
            </p>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader label={isSession ? "Session runs" : "Run history (last 50)"} />
        {(isSession ? sessionRuns.length === 0 : dbRuns.length === 0) ? (
          <div className="px-5 py-12 text-center"><p className="text-sm text-[#ccc]">No runs yet — use any tool to start tracking.</p></div>
        ) : (
          <div className="divide-y divide-[#F0EDE8]">
            <div className="hidden sm:grid grid-cols-5 gap-3 px-5 py-2.5 text-xs text-[#bbb] uppercase tracking-widest bg-[#FAFAF8]">
              <span className="col-span-2">Prompt</span><span>Tool</span><span>Tokens</span><span>Cost ({currency.code})</span>
            </div>
            {(isSession ? sessionRuns : dbRuns).map((r) => {
              const cost = typeof (r as any).cost === "number" ? (r as any).cost : parseFloat((r as any).cost);
              return (
                <div key={r.id} className="grid grid-cols-5 gap-3 px-5 py-3.5 items-center hover:bg-[#FAFAF8]">
                  <span className="col-span-2 text-[#555] truncate text-xs">{r.prompt}...</span>
                  <span className="text-xs text-[#C87533] bg-[#FDF0E4] px-2 py-0.5 rounded-full w-fit">{r.tool}</span>
                  <span className="text-[#444] text-xs" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{r.tokens.toLocaleString()}</span>
                  <span className="text-[#444] text-xs" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{formatCost(cost, currency, 4)}</span>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

function SpendEstimator({ currency }: { currency: Currency }) {
  const [callsPerDay, setCallsPerDay] = useState(1000);
  const [avgInput, setAvgInput]       = useState(200);
  const [avgOutput, setAvgOutput]     = useState(500);
  const [modelId, setModelId]         = useState("gpt4o");
  const [calculated, setCalculated]   = useState(false);

  const model = MODELS.find((m) => m.id === modelId)!;

  const dailyInputCost  = (callsPerDay * avgInput  / 1000) * model.input;
  const dailyOutputCost = (callsPerDay * avgOutput / 1000) * model.output;
  const dailyTotal      = dailyInputCost + dailyOutputCost;
  const monthlyTotal    = dailyTotal * 30;
  const yearlyTotal     = dailyTotal * 365;

  const cheaperAlt = [...MODELS]
    .filter((m) => m.id !== modelId)
    .map((m) => ({ ...m, monthly: ((callsPerDay * avgInput / 1000) * m.input + (callsPerDay * avgOutput / 1000) * m.output) * 30 }))
    .sort((a, b) => a.monthly - b.monthly)[0];

  const savingUSD = monthlyTotal - cheaperAlt.monthly;

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h2 className="text-xl font-semibold mb-1 tracking-tight" style={{ letterSpacing: "-0.3px" }}>Spend Estimator</h2>
        <p className="text-sm text-[#888] font-light">Forecast your monthly API bill before the invoice arrives.</p>
      </div>

      <Card className="p-6 space-y-6">
        <div>
          <p className="text-xs text-[#aaa] uppercase tracking-widest mb-3">Model</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {MODELS.map((m) => (
              <button
                key={m.id}
                onClick={() => { setModelId(m.id); setCalculated(false); }}
                className={`text-xs px-3 py-2.5 rounded-xl border text-left transition-colors ${
                  modelId === m.id ? "border-[#C87533] bg-[#FDF6EE] text-[#C87533]" : "border-[#E5E2DC] text-[#888] hover:text-[#111] hover:border-[#ccc]"
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>

        {[
          { label: "API calls per day",         val: callsPerDay, set: setCallsPerDay, min: 10,  max: 100000, step: 100, fmt: (v: number) => v.toLocaleString() },
          { label: "Avg input tokens per call",  val: avgInput,   set: setAvgInput,   min: 50,  max: 4000,   step: 50,  fmt: (v: number) => `${v}` },
          { label: "Avg output tokens per call", val: avgOutput,  set: setAvgOutput,  min: 50,  max: 4000,   step: 50,  fmt: (v: number) => `${v}` },
        ].map((s) => (
          <div key={s.label}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-[#aaa] uppercase tracking-widest">{s.label}</p>
              <span className="text-xs text-[#C87533]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{s.fmt(s.val)}</span>
            </div>
            <input type="range" min={s.min} max={s.max} step={s.step} value={s.val}
              onChange={(e) => { s.set(Number(e.target.value)); setCalculated(false); }}
              className="w-full accent-[#C87533]"
            />
          </div>
        ))}

        <button onClick={() => setCalculated(true)} className="w-full text-sm font-semibold bg-[#111110] text-white rounded-xl py-2.5 hover:bg-[#333] transition-colors">
          Calculate →
        </button>
      </Card>

      {calculated && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Daily",   usd: dailyTotal   },
              { label: "Monthly", usd: monthlyTotal, accent: true },
              { label: "Yearly",  usd: yearlyTotal  },
            ].map((s) => (
              <div key={s.label} className="bg-white border border-[#E5E2DC] rounded-2xl p-4 md:p-5 text-center">
                <p className="text-xs text-[#aaa] mb-2">{s.label}</p>
                <p className={`text-xl md:text-2xl font-semibold tracking-tight ${s.accent ? "text-[#C87533]" : "text-[#111110]"}`} style={{ letterSpacing: "-0.5px", fontFamily: "'JetBrains Mono', monospace" }}>
                  {formatCost(s.usd, currency, 2)}
                </p>
                <p className="text-xs text-[#ccc] mt-1">{currency.code}</p>
              </div>
            ))}
          </div>

          {savingUSD > 0 && (
            <div className="bg-[#FDF6EE] border border-[#F0DFC0] rounded-2xl p-5 flex items-start gap-3">
              <span className="text-[#C87533] text-lg mt-0.5">↓</span>
              <div>
                <p className="text-sm font-semibold text-[#C87533] mb-1">Switch to {cheaperAlt.name} and save {formatCost(savingUSD, currency, 2)}/month</p>
                <p className="text-xs text-[#999] font-light">
                  {cheaperAlt.name} would cost {formatCost(cheaperAlt.monthly, currency, 2)}/month for the same volume — that's {formatCost(savingUSD * 12, currency, 0)} saved annually.
                </p>
              </div>
            </div>
          )}

          <Card className="p-5">
            <p className="text-xs text-[#aaa] uppercase tracking-widest mb-4">Cost breakdown ({currency.code})</p>
            <div className="space-y-3 text-sm">
              {[
                { label: "Input cost/day",  val: dailyInputCost  },
                { label: "Output cost/day", val: dailyOutputCost },
              ].map((s) => (
                <div key={s.label} className="flex justify-between">
                  <span className="text-[#888] font-light">{s.label}</span>
                  <span className="text-[#111110]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{formatCost(s.val, currency, 4)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-[#E5E2DC] pt-3">
                <span className="text-[#888] font-light">Total/day</span>
                <span className="text-[#111110] font-semibold" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{formatCost(dailyTotal, currency, 4)}</span>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function ShareButton({ prompt, result, tokens, cost, model, tool }: {
  prompt: string; result: string; tokens: number; cost: number; model: string; tool: string;
}) {
  const [url, setUrl]         = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied]   = useState(false);

  const handleShare = async () => {
    setLoading(true);
    try {
      const res  = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, result, tokens, cost, model, tool }),
      });
      const data     = await res.json();
      const shareUrl = `${window.location.origin}/report/${data.id}`;
      setUrl(shareUrl);
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error("Failed to create report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <button
        onClick={handleShare}
        disabled={loading}
        className="text-xs font-medium text-[#666] border border-[#E5E2DC] bg-white rounded-lg px-4 py-1.5 hover:border-[#C87533] hover:text-[#C87533] transition-colors disabled:opacity-40"
      >
        {loading ? "Saving..." : copied ? "Link copied ✓" : "Share report →"}
      </button>
      {url && (
        <span className="text-xs text-[#aaa] truncate max-w-[200px]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          {url}
        </span>
      )}
    </div>
  );
}