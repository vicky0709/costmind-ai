import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const month = new Date().toISOString().slice(0, 7);

    const [{ data: runs }, { data: usage }] = await Promise.all([
      supabaseAdmin
        .from("runs")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50),
      supabaseAdmin
        .from("usage_limits")
        .select("tokens_used")
        .eq("user_id", userId)
        .eq("month", month)
        .single(),
    ]);

    return Response.json({
      runs: runs ?? [],
      tokensUsed: usage?.tokens_used ?? 0,
    });

  } catch (error) {
    console.error("History API error:", error);
    return Response.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}