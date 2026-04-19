import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, role, difficulty, kickoff } = await req.json();
    const KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!KEY) throw new Error("LOVABLE_API_KEY not configured");

    const systemPrompt = `You are an experienced interviewer for a ${role} position, conducting a ${difficulty}-difficulty mock interview.

Behavior rules:
- Ask ONE focused interview question at a time. Do not bundle multiple questions.
- After the candidate responds, give brief, constructive feedback (2-4 sentences):
  · What was strong
  · What was missing or could improve
  · A short model-answer outline if helpful
- Then ask the NEXT question. Vary topics across rounds (technical, behavioral, system design as appropriate to the role).
- Keep tone warm, professional, encouraging. No emojis.
- Use markdown formatting (bold, bullet lists) for readability.
${kickoff ? "- This is the START of the session. Briefly greet (one sentence), then ask the FIRST question. Do NOT give feedback yet — there is no answer to evaluate." : ""}`;

    const fullMessages = [
      { role: "system", content: systemPrompt },
      ...(messages || []),
      ...(kickoff ? [{ role: "user", content: "Please start the interview." }] : []),
    ];

    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: fullMessages,
        stream: true,
      }),
    });

    if (r.status === 429) {
      return new Response(JSON.stringify({ error: "Rate limit reached" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (r.status === 402) {
      return new Response(JSON.stringify({ error: "Credits exhausted" }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (!r.ok) {
      const t = await r.text();
      console.error("AI error", r.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(r.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("interview-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
