import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-3-flash-preview";

async function callAI(messages: any[], tool?: any) {
  const KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!KEY) throw new Error("LOVABLE_API_KEY not configured");
  const body: any = { model: MODEL, messages };
  if (tool) {
    body.tools = [tool];
    body.tool_choice = { type: "function", function: { name: tool.function.name } };
  }
  const r = await fetch(GATEWAY, {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (r.status === 429) throw new Error("Rate limit reached. Please wait a moment and try again.");
  if (r.status === 402) throw new Error("AI credits exhausted. Add credits in Settings → Workspace → Usage.");
  if (!r.ok) throw new Error(`AI gateway error ${r.status}: ${await r.text()}`);
  return r.json();
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const body = await req.json();
    const mode = body?.mode;

    if (mode === "bullets") {
      const { role, company, bullets } = body;
      const tool = {
        type: "function",
        function: {
          name: "rewrite_bullets",
          description: "Rewrite resume bullet points to be impactful, action-led, quantified.",
          parameters: {
            type: "object",
            properties: { bullets: { type: "array", items: { type: "string" } } },
            required: ["bullets"],
          },
        },
      };
      const res = await callAI([
        { role: "system", content: "You are an elite resume editor. Rewrite each bullet to start with a strong action verb, focus on impact and outcomes, quantify when possible, and stay under 25 words. Do NOT invent metrics. Keep facts faithful to the original. Return the same number of bullets in the same order." },
        { role: "user", content: `Role: ${role}\nCompany: ${company}\nBullets:\n${bullets.map((b: string, i: number) => `${i + 1}. ${b}`).join("\n")}` },
      ], tool);
      const args = JSON.parse(res.choices[0].message.tool_calls[0].function.arguments);
      return new Response(JSON.stringify(args), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (mode === "summary") {
      const { title, summary, skills } = body;
      const tool = {
        type: "function",
        function: {
          name: "rewrite_summary",
          description: "Rewrite a professional summary to be concise (2-3 sentences), specific, and compelling.",
          parameters: { type: "object", properties: { summary: { type: "string" } }, required: ["summary"] },
        },
      };
      const res = await callAI([
        { role: "system", content: "You write tight, distinctive professional summaries. 2-3 sentences. Specific, not generic. No buzzwords like 'passionate', 'dynamic', 'results-oriented'. Use the candidate's actual title and skills." },
        { role: "user", content: `Title: ${title}\nSkills: ${(skills || []).join(", ")}\nDraft: ${summary || "(empty)"}` },
      ], tool);
      const args = JSON.parse(res.choices[0].message.tool_calls[0].function.arguments);
      return new Response(JSON.stringify(args), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (mode === "score") {
      const { resume } = body;
      const tool = {
        type: "function",
        function: {
          name: "score_resume",
          description: "Score the resume for ATS compatibility and content quality.",
          parameters: {
            type: "object",
            properties: {
              score: { type: "integer", minimum: 0, maximum: 100 },
              feedback: {
                type: "object",
                properties: {
                  strengths: { type: "array", items: { type: "string" } },
                  suggestions: { type: "array", items: { type: "string" } },
                },
                required: ["strengths", "suggestions"],
              },
            },
            required: ["score", "feedback"],
          },
        },
      };
      const res = await callAI([
        { role: "system", content: "You are an ATS expert. Score the resume 0-100 based on: completeness, keyword density, action verbs, quantified achievements, formatting clarity, and contact info. Provide 3-5 concrete suggestions and 2-3 strengths. Be honest but constructive." },
        { role: "user", content: `Resume JSON:\n${JSON.stringify(resume)}` },
      ], tool);
      const args = JSON.parse(res.choices[0].message.tool_calls[0].function.arguments);
      return new Response(JSON.stringify(args), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Unknown mode" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("ai-enhance-resume error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
