"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const BUILT_FOR = ["AI Engineers", "Founders", "ML Teams", "DevOps", "Product Teams"];

const TOOLS = [
  { icon: "✦", tag: "Prompt optimizer",  title: "Cut token waste instantly",             desc: "Paste any prompt. Get a tighter rewrite, a list of issues, and a cost estimate per 1,000 calls.", color: "#C87533", bg: "#FDF6EE" },
  { icon: "⇄", tag: "Model comparison",  title: "Find the cheapest model for your task", desc: "GPT-4o vs Gemini vs Claude — real cost based on your actual prompt and output length.",            color: "#3B7DD8", bg: "#EEF4FD" },
  { icon: "↗", tag: "Token tracker",     title: "See every run, every token",             desc: "Persistent run history saved per user. Session view and full history from Supabase.",              color: "#2A9D6F", bg: "#EEF8F4" },
  { icon: "◎", tag: "Spend estimator",   title: "Forecast before the invoice arrives",    desc: "Enter your usage patterns. Get daily, monthly, and yearly projections with model switch savings.", color: "#7B5EA7", bg: "#F4F1F9" },
];

const FAQS = [
  { q: "Is CostMind AI free?",                    a: "Yes, free to start with no credit card needed. You get 500,000 tokens per month on the free plan." },
  { q: "Which models does it support?",            a: "GPT-4o, GPT-4o mini, Gemini 1.5 Pro, Claude 3.5 Sonnet, and Llama 3 70B — with automatic fallback if one is unavailable." },
  { q: "Is my data saved?",                        a: "Your run history is saved to your account so you can track usage over time. We don't use your prompts for training." },
  { q: "How is cost calculated?",                  a: "Based on publicly available pricing per 1,000 tokens from each provider. Costs update when providers change their rates." },
  { q: "What happens when I hit the token limit?", a: "You'll get a clear message and your limit resets at the start of each month." },
  { q: "Can I use this without signing up?",       a: "You can try the live demo on the homepage without an account. Full history and tracking require a free account." },
];

const STACK = [
  { name: "Next.js",      slug: "nextdotjs"  },
  { name: "TypeScript",   slug: "typescript" },
  { name: "Supabase",     slug: "supabase"   },
  { name: "Clerk",        slug: "clerk"      },
  { name: "Tailwind CSS", slug: "tailwindcss"},
];

export default function LandingPage() {
  const [builtForIdx, setBuiltForIdx] = useState(0);
  const [input, setInput]             = useState("");
  const [loading, setLoading]         = useState(false);
  const [result, setResult]           = useState("");
  const [ran, setRan]                 = useState(false);
  const [tokens, setTokens]           = useState<number | null>(null);
  const [cost, setCost]               = useState<string | null>(null);
  const [openFaq, setOpenFaq]         = useState<number | null>(null);

  useEffect(() => {
    const t = setInterval(() => setBuiltForIdx((i) => (i + 1) % BUILT_FOR.length), 2000);
    return () => clearInterval(t);
  }, []);

  const tokenCount = Math.ceil(input.length / 4);

  const handleOptimize = async () => {
    if (!input.trim() || loading) return;
    setLoading(true);
    setResult("");
    setRan(false);
    try {
      const res  = await fetch("/api/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input, mode: "prompt" }),
      });
      const data = await res.json();
      if (data.error) { setResult(data.error); return; }
      setResult(data.result || "");
      setTokens(data.tokens ?? null);
      setCost(data.cost ?? null);
      setRan(true);
    } catch {
      setResult("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F5F3EF] text-[#111110]" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* Nav */}
      <nav className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
        <span className="text-base font-semibold tracking-tight">CostMind<span className="text-[#C87533]">AI</span></span>
        <div className="hidden md:flex items-center gap-8">
          <a href="#tools" className="text-sm text-[#555] hover:text-[#111] transition-colors">Tools</a>
          <a href="#how"   className="text-sm text-[#555] hover:text-[#111] transition-colors">How it works</a>
          <a href="#demo"  className="text-sm text-[#555] hover:text-[#111] transition-colors">Try it</a>
          <a href="#faq"   className="text-sm text-[#555] hover:text-[#111] transition-colors">FAQ</a>
          <Link href="/dashboard" className="text-sm text-[#555] hover:text-[#111] transition-colors">Login</Link>
        </div>
        <Link href="/dashboard" className="text-sm font-semibold bg-[#111110] text-white rounded-lg px-5 py-2.5 hover:bg-[#333] transition-colors">
          Get Started
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative max-w-5xl mx-auto px-6 pt-20 pb-24 text-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 50% at 50% 40%, rgba(200,117,51,0.12) 0%, rgba(100,180,160,0.08) 50%, transparent 80%)" }} />

        <p className="text-sm text-[#888] mb-6 tracking-wide">LLM Cost Intelligence</p>

        <h1 className="text-5xl md:text-6xl font-semibold leading-[1.1] text-[#111110] mb-5 mx-auto" style={{ maxWidth: "700px", letterSpacing: "-1.5px" }}>
          Control every rupee of your AI spend
        </h1>

        <p className="text-lg text-[#666] font-light mb-3" style={{ maxWidth: "480px", margin: "0 auto 12px" }}>
          Token optimization, model comparison and spend forecasting.
        </p>

        <p className="text-sm text-[#888] mb-10">
          Built for {" "}
          <span key={builtForIdx} className="text-[#C87533] font-medium inline-block" style={{ animation: "fadeSlide 0.4s ease" }}>
            {BUILT_FOR[builtForIdx]}
          </span>
        </p>

        <div className="flex gap-3 justify-center flex-wrap mb-20">
          <Link href="/dashboard" className="text-sm font-semibold bg-[#111110] text-white rounded-lg px-6 py-3 hover:bg-[#333] transition-colors">
            Get Started
          </Link>
          <a href="#tools" className="text-sm font-medium text-[#111] border border-[#ccc] bg-white rounded-lg px-6 py-3 hover:border-[#999] transition-colors">
            Explore tools
          </a>
        </div>

        <p className="text-xs text-[#bbb] mb-5 uppercase tracking-widest">Built with</p>
        <div className="flex items-center justify-center gap-8 flex-wrap">
          {STACK.map((t) => (
            <div key={t.name} className="flex items-center gap-2 opacity-50 hover:opacity-80 transition-opacity">
              <img src={`https://cdn.simpleicons.org/${t.slug}`} alt={t.name} width={16} height={16} style={{ filter: "grayscale(1)" }} />
              <span className="text-xs font-medium text-[#666]">{t.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="border-t border-b border-[#E5E2DC] bg-white">
        <div className="max-w-5xl mx-auto px-6 py-16 grid grid-cols-2 md:grid-cols-4 gap-10 text-center">
          {[
            { val: "↓ 48%", label: "Avg token reduction" },
            { val: "4",     label: "Tools in one workspace" },
            { val: "3",     label: "Fallback models" },
            { val: "Free",  label: "To get started" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-4xl font-semibold text-[#111110] mb-2" style={{ letterSpacing: "-1px" }}>{s.val}</div>
              <div className="text-sm text-[#888]">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Tools */}
      <section id="tools" className="max-w-5xl mx-auto px-6 py-24">
        <p className="text-xs text-[#aaa] uppercase tracking-widest text-center mb-4">The toolkit</p>
        <h2 className="text-4xl font-semibold text-center text-[#111110] mb-4" style={{ letterSpacing: "-0.8px" }}>Meet the tools</h2>
        <p className="text-center text-[#888] text-base mb-16 font-light">
          From prompt efficiency to monthly forecasting.<br />Pick the tool that fits your current problem.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {TOOLS.map((t) => (
            <div key={t.tag} className="rounded-2xl p-8 border border-[#E5E2DC] hover:border-[#ccc] transition-colors" style={{ background: t.bg }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-base mb-5" style={{ background: `${t.color}18`, color: t.color, border: `1px solid ${t.color}30` }}>
                {t.icon}
              </div>
              <p className="text-xs font-medium mb-2" style={{ color: t.color }}>{t.tag}</p>
              <h3 className="text-lg font-semibold text-[#111110] mb-2 tracking-tight">{t.title}</h3>
              <p className="text-sm text-[#666] leading-relaxed font-light">{t.desc}</p>
              <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium mt-5 transition-colors" style={{ color: t.color }}>
                Try {t.tag} →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Live demo */}
      <section id="demo" className="bg-white border-t border-[#E5E2DC]">
        <div className="max-w-3xl mx-auto px-6 py-24">
          <p className="text-xs text-[#aaa] uppercase tracking-widest text-center mb-4">Try it now</p>
          <h2 className="text-4xl font-semibold text-center text-[#111110] mb-4" style={{ letterSpacing: "-0.8px" }}>
            Paste a prompt.<br />See what's wasting tokens.
          </h2>
          <p className="text-center text-[#888] text-base mb-12 font-light">No sign-up required. Real AI output.</p>

          <div className="border border-[#E5E2DC] rounded-2xl overflow-hidden bg-[#FAFAF8]">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5E2DC]">
              <span className="text-xs text-[#aaa] uppercase tracking-widest">Your prompt</span>
              {ran && <span className="text-xs bg-[#FDF0E4] text-[#C87533] px-2.5 py-0.5 rounded-full font-medium">Live result</span>}
            </div>
            <textarea
              className="w-full bg-transparent outline-none resize-none text-sm text-[#111] px-5 py-4 placeholder:text-[#bbb] leading-relaxed font-light"
              rows={3}
              placeholder="e.g. My AWS bill jumped ₹2L this month. What's causing it and how do I reduce it fast?"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <div className="flex items-center justify-between px-5 py-3 border-t border-[#E5E2DC]">
              <span className="text-xs text-[#bbb]" style={{ fontFamily: "'JetBrains Mono', monospace" }}>~{tokenCount} tokens</span>
              <button
                onClick={handleOptimize}
                disabled={loading || !input.trim()}
                className="text-xs font-semibold bg-[#111110] text-white rounded-lg px-5 py-2 disabled:opacity-30 hover:bg-[#333] transition-colors"
              >
                {loading ? "Optimizing..." : "Optimize →"}
              </button>
            </div>
            {(loading || result) && (
              <div className="border-t border-[#E5E2DC]">
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5E2DC] bg-white">
                  <span className="text-xs text-[#aaa] uppercase tracking-widest">Insights</span>
                  {tokens && cost && (
                    <div className="flex gap-2">
                      <span className="text-xs bg-[#FDF0E4] text-[#C87533] px-2.5 py-0.5 rounded-full" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{tokens} tokens</span>
                      <span className="text-xs bg-[#EEF4FD] text-[#3B7DD8] px-2.5 py-0.5 rounded-full" style={{ fontFamily: "'JetBrains Mono', monospace" }}>${cost}</span>
                    </div>
                  )}
                </div>
                <div className="px-5 py-5 text-sm text-[#444] leading-relaxed font-light whitespace-pre-line bg-[#FAFAF8]">
                  {loading ? <span className="text-[#bbb] italic">Analyzing your prompt...</span> : result}
                </div>
              </div>
            )}
          </div>
          <p className="text-center text-xs text-[#bbb] mt-4">Full formatted output with section breakdown available in the dashboard.</p>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="max-w-5xl mx-auto px-6 py-24 border-t border-[#E5E2DC]">
        <p className="text-xs text-[#aaa] uppercase tracking-widest text-center mb-4">How it works</p>
        <h2 className="text-4xl font-semibold text-center text-[#111110] mb-16" style={{ letterSpacing: "-0.8px" }}>Simple by design.</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { num: "01", title: "Paste your prompt or usage data", desc: "No integrations. No API keys required from your side. Just paste and go." },
            { num: "02", title: "CostMind analyzes and compares",  desc: "Our AI identifies token waste, compares models and estimates savings across providers." },
            { num: "03", title: "Get actionable cost decisions",   desc: "Optimized rewrites, cheapest model picks and monthly forecasts — all in one workspace." },
          ].map((s) => (
            <div key={s.num} className="border border-[#E5E2DC] rounded-2xl p-7 bg-white">
              <div className="text-xs font-semibold text-[#C87533] mb-5" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{s.num}</div>
              <h3 className="text-base font-semibold text-[#111110] mb-3 tracking-tight leading-snug">{s.title}</h3>
              <p className="text-sm text-[#777] leading-relaxed font-light">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quote */}
      <section className="bg-[#111110] py-24">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="text-4xl text-[#C87533] mb-8" style={{ fontFamily: "Georgia, serif" }}>"</div>
          <p className="text-2xl text-white font-light leading-relaxed mb-8" style={{ letterSpacing: "-0.3px" }}>
            Most cost tools show you graphs. CostMind tells you what's wrong and how to fix it, before the bill lands.
          </p>
          <p className="text-sm text-[#666]">The idea behind CostMind AI</p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-3xl mx-auto px-6 py-24">
        <p className="text-xs text-[#aaa] uppercase tracking-widest text-center mb-4">FAQ</p>
        <h2 className="text-4xl font-semibold text-center text-[#111110] mb-16" style={{ letterSpacing: "-0.8px" }}>Common questions.</h2>
        <div className="space-y-2">
          {FAQS.map((faq, i) => (
            <div key={i} className="border border-[#E5E2DC] rounded-2xl bg-white overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-5 text-left hover:bg-[#FAFAF8] transition-colors"
              >
                <span className="text-sm font-semibold text-[#111110] pr-4">{faq.q}</span>
                <span className="text-[#aaa] text-lg flex-shrink-0">{openFaq === i ? "−" : "+"}</span>
              </button>
              {openFaq === i && (
                <div className="px-6 pb-5">
                  <p className="text-sm text-[#666] leading-relaxed font-light">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-6 py-28 text-center border-t border-[#E5E2DC]">
        <h2 className="text-5xl font-semibold text-[#111110] mb-5" style={{ letterSpacing: "-1.2px" }}>
          Know what you're spending.<br />Ship without surprises.
        </h2>
        <p className="text-[#888] text-base mb-10 font-light">No setup. No credit card. Start in 2 minutes.</p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link href="/dashboard" className="text-sm font-semibold bg-[#111110] text-white rounded-lg px-7 py-3.5 hover:bg-[#333] transition-colors">
            Get started free
          </Link>
          <a href="#tools" className="text-sm font-medium text-[#111] border border-[#ccc] bg-white rounded-lg px-7 py-3.5 hover:border-[#999] transition-colors">
            Explore tools
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5E2DC] bg-white">
        <div className="max-w-5xl mx-auto px-6 py-14 grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="col-span-2 md:col-span-1">
            <span className="text-base font-semibold tracking-tight">CostMind<span className="text-[#C87533]">AI</span></span>
            <p className="text-sm text-[#aaa] mt-3 leading-relaxed font-light">LLM cost intelligence for AI teams.</p>
          </div>
          {[
            { title: "Product", links: ["Prompt optimizer", "Model comparison", "Token tracker", "Spend estimator"] },
            { title: "Company", links: ["About", "Blog", "Pricing", "Contact"] },
            { title: "Help",    links: ["FAQ", "Docs", "Status", "Discord"] },
          ].map((col) => (
            <div key={col.title}>
              <p className="text-xs text-[#aaa] uppercase tracking-widest mb-4">{col.title}</p>
              {col.links.map((l) => (
                <a key={l} href={l === "FAQ" ? "#faq" : "#"} className="block text-sm text-[#666] mb-3 hover:text-[#111] transition-colors font-light">{l}</a>
              ))}
            </div>
          ))}
        </div>
        <div className="border-t border-[#E5E2DC] max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
          <span className="text-xs text-[#aaa]">© 2026 CostMind AI. All rights reserved.</span>
          <div className="flex gap-6">
            <a href="#" className="text-xs text-[#aaa] hover:text-[#111] transition-colors">Privacy</a>
            <a href="#" className="text-xs text-[#aaa] hover:text-[#111] transition-colors">Terms</a>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes fadeSlide {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </main>
  );
}