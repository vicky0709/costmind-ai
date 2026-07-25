import { supabaseAdmin as db } from "@/lib/supabase-admin";
import { nanoid } from "nanoid";

export async function POST(req: Request) {
  try {
    const { prompt, result, tokens, cost, model, tool } = await req.json();

    if (!result) return Response.json({ error: "Missing result" }, { status: 400 });

    const id = nanoid(10);

    await db.from("reports").insert({ id, prompt, result, tokens, cost, model, tool });

    return Response.json({ id });
  } catch (error) {
    console.error("Report save error:", error);
    return Response.json({ error: "Failed to save report" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) return Response.json({ error: "Missing id" }, { status: 400 });

    const { data, error } = await db.from("reports").select("*").eq("id", id).single();

    if (error || !data) return Response.json({ error: "Report not found" }, { status: 404 });

    return Response.json(data);
  } catch (error) {
    console.error("Report fetch error:", error);
    return Response.json({ error: "Failed to fetch report" }, { status: 500 });
  }
}