import OpenAI from "openai";
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin as db } from "@/lib/supabase-admin";

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

const MODELS = [
  "google/gemma-4-31b-it:free",
  "google/gemini-2.0-flash-exp:free",
  "meta-llama/llama-3.1-8b-instruct",
];

// 10 requests per minute per user
const rateLimit = new Map<string, { count: number; resetAt: number }>();

function checkRate(key: string): boolean {
  const now = Date.now();
  const entry = rateLimit.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimit.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 10) return false;
  entry.count++;
  return true;
}

function systemPrompt(mode: string) {
  if (mode === "cost") {
    return `You are CostMind AI, a cloud cost intelligence assistant.
Your job:
- Analyze cloud and infrastructure costs
- Identify waste and inefficiencies
- Suggest actionable cost reduction strategies
- Estimate potential savings`;
  }
  return `You are CostMind AI, specialized in LLM cost optimization.
Your job:
- Identify unnecessary tokens
- Shorten prompts
- Suggest improvements
- Estimate cost savings

Respond in this format:
1. Issues in Prompt
2. Optimized Prompt
3. Token Reduction Tips
4. Estimated Savings (%)`;
}

function userMessage(prompt: string, mode: string) {
  if (mode === "cost") return prompt;
  return `Optimize this prompt for cost efficiency:\n\n${prompt}`;
}
import { encodingForModel } from "js-tiktoken";

function countTokens(text: string) {
  try {
    const enc = encodingForModel("gpt-4o");
    const tokens = enc.encode(text).length;
    return tokens;
  } catch {
    // fallback if encoding fails
    return Math.ceil(text.length / 4);
  }
}
async function upsertUser(userId: string, email: string) {
  await db.from("users").upsert({ id: userId, email }, { onConflict: "id" });
}

async function saveRun(userId: string, prompt: string, tokens: number, cost: number, model: string, tool: string) {
  await db.from("runs").insert({
    user_id: userId,
    prompt: prompt.slice(0, 200),
    tokens,
    cost,
    model,
    tool,
  });
}

async function updateUsage(userId: string, tokens: number) {
  const month = new Date().toISOString().slice(0, 7);
  const { data } = await db.from("usage_limits").select("*").eq("user_id", userId).eq("month", month).single();

  if (data) {
    await db.from("usage_limits")
      .update({ tokens_used: data.tokens_used + tokens, runs_count: data.runs_count + 1 })
      .eq("user_id", userId)
      .eq("month", month);
  } else {
    await db.from("usage_limits").insert({ user_id: userId, month, tokens_used: tokens, runs_count: 1 });
  }
}

export async function POST(req: Request) {
  try {
    const { userId, sessionClaims } = await auth();
    const { prompt, mode = "prompt" } = await req.json();

    if (!prompt) return Response.json({ error: "Missing prompt" }, { status: 400 });

    // Rate limit by user ID or IP
    const rateLimitKey = userId ?? req.headers.get("x-forwarded-for") ?? "anonymous";
    if (!checkRate(rateLimitKey)) {
      return Response.json({ error: "Too many requests. You can run 10 optimizations per minute." }, { status: 429 });
    }

    // Monthly token cap
    if (userId) {
      const month = new Date().toISOString().slice(0, 7);
      const { data: usage } = await db.from("usage_limits").select("tokens_used").eq("user_id", userId).eq("month", month).single();
      if (usage && usage.tokens_used > 500_000) {
        return Response.json({ error: "Monthly token limit reached. Resets next month." }, { status: 429 });
      }
    }

    const messages = [
      { role: "system" as const, content: systemPrompt(mode) },
      { role: "user"   as const, content: userMessage(prompt, mode) },
    ];

    let output = "";
    let usedModel = "";
    let lastError: unknown = null;

    for (const model of MODELS) {
      try {
        const res = await openai.chat.completions.create({ model, messages });
        output = res.choices[0].message.content || "";
        usedModel = model;
        break;
      } catch (err) {
        console.warn(`${model} failed, trying next...`);
        lastError = err;
      }
    }

    if (!output) {
      console.error("All models failed:", lastError);
      return Response.json({ error: "All models are currently unavailable. Try again in a moment." }, { status: 503 });
    }

    const totalTokens = countTokens(prompt) + countTokens(output);
    const cost = (totalTokens / 1000) * 0.002;

    if (userId) {
      const email = (sessionClaims?.email as string) ?? "";
      await upsertUser(userId, email);
      await saveRun(userId, prompt, totalTokens, cost, usedModel, mode === "cost" ? "Cost Advisor" : "Prompt Optimizer");
      await updateUsage(userId, totalTokens);
    }

    return Response.json({
      result: output,
      tokens: totalTokens,
      cost: cost.toFixed(6),
      model: usedModel,
    });

  } catch (error) {
    console.error("API error:", error);
    return Response.json({ error: "Failed to process request" }, { status: 500 });
  }
}