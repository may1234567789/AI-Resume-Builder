import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Download, Loader2, Plus, Sparkles, Trash2, Wand2, Gauge } from "lucide-react";
import { ResumeData, emptyResume } from "@/types/builders";
import { ClassicTemplate, ModernTemplate } from "@/components/resume/Templates";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getResume, upsertResume, createResume, SavedResume } from "@/lib/storage";

const ResumeBuilder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [enhancing, setEnhancing] = useState(false);
  const [scoring, setScoring] = useState(false);
  const [template, setTemplate] = useState<"classic" | "modern">("classic");
  const [data, setData] = useState<ResumeData>(emptyResume);
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<any>(null);
  const [title, setTitle] = useState("Untitled Resume");
  const [resumeId, setResumeId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let item: SavedResume | null = id ? getResume(id) : null;
    if (!item) {
      // No id or not found: create a new one and navigate to it
      item = createResume();
      navigate(`/resume/${item.id}`, { replace: true });
    }
    setResumeId(item.id);
    setTitle(item.title);
    setTemplate(item.template);
    setData({ ...emptyResume, ...item.data });
    setScore(item.score);
    setFeedback(item.feedback);
    setHydrated(true);
  }, [id, navigate]);

  useEffect(() => {
    if (!hydrated || !resumeId) return;
    upsertResume({ id: resumeId, title, template, data, score, feedback, updatedAt: Date.now() });
  }, [data, template, score, feedback, title, resumeId, hydrated]);

  const upd = (patch: Partial<ResumeData>) => setData((d) => ({ ...d, ...patch }));
  const updPersonal = (k: keyof ResumeData["personal"], v: string) => setData((d) => ({ ...d, personal: { ...d.personal, [k]: v } }));
  const uid = () => crypto.randomUUID();

  const enhanceBullets = async (expIdx: number) => {
    const exp = data.experience[expIdx];
    if (!exp.bullets.some((b) => b.trim())) { toast.error("Write some bullet points first"); return; }
    setEnhancing(true);
    try {
      const { data: res, error } = await supabase.functions.invoke("ai-enhance-resume", {
        body: { mode: "bullets", role: exp.role, company: exp.company, bullets: exp.bullets.filter(Boolean) },
      });
      if (error) throw error;
      if (res?.bullets) {
        const next = [...data.experience];
        next[expIdx] = { ...exp, bullets: res.bullets };
        upd({ experience: next });
        toast.success("Bullets enhanced");
      }
    } catch (e: any) { toast.error(e?.message ?? "Enhance failed"); } finally { setEnhancing(false); }
  };

  const enhanceSummary = async () => {
    setEnhancing(true);
    try {
      const { data: res, error } = await supabase.functions.invoke("ai-enhance-resume", {
        body: { mode: "summary", title: data.personal.title, summary: data.personal.summary, skills: data.skills },
      });
      if (error) throw error;
      if (res?.summary) { updPersonal("summary", res.summary); toast.success("Summary polished"); }
    } catch (e: any) { toast.error(e?.message ?? "Failed"); } finally { setEnhancing(false); }
  };

  const runScore = async () => {
    setScoring(true);
    try {
      const { data: res, error } = await supabase.functions.invoke("ai-enhance-resume", { body: { mode: "score", resume: data } });
      if (error) throw error;
      if (res) { setScore(res.score); setFeedback(res.feedback); toast.success(`ATS score: ${res.score}/100`); }
    } catch (e: any) { toast.error(e?.message ?? "Failed"); } finally { setScoring(false); }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="border-b border-border bg-background no-print">
        <div className="container flex h-14 items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Button asChild variant="ghost" size="sm"><Link to="/resumes"><ArrowLeft className="h-4 w-4" /></Link></Button>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-8 max-w-xs border-0 bg-transparent px-2 font-display text-base font-semibold focus-visible:bg-secondary/40"
            />
            <span className="hidden sm:inline text-xs text-muted-foreground">Auto-saved</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={runScore} disabled={scoring}>
              {scoring ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gauge className="h-4 w-4" />} ATS score
            </Button>
            <Button variant="ember" size="sm" onClick={() => window.print()}>
              <Download className="h-4 w-4" /> Download PDF
            </Button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-0">
        <div className="border-r border-border bg-secondary/20 no-print">
          <div className="mx-auto max-w-2xl space-y-6 p-6 md:p-10">
            <div className="flex items-center justify-between gap-4">
              <Tabs value={template} onValueChange={(v) => setTemplate(v as any)}>
                <TabsList>
                  <TabsTrigger value="classic">Classic</TabsTrigger>
                  <TabsTrigger value="modern">Modern</TabsTrigger>
                </TabsList>
              </Tabs>
              {score !== null && (
                <div className="rounded-full bg-accent-soft px-3 py-1 text-sm font-medium text-accent">ATS {score}/100</div>
              )}
            </div>

            {feedback && (
              <div className="rounded-lg border border-border bg-card p-4 text-sm">
                <p className="mb-2 font-semibold">Suggestions</p>
                <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                  {(feedback.suggestions ?? []).slice(0, 5).map((s: string, i: number) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            )}

            <Section title="Personal">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Full name"><Input value={data.personal.fullName} onChange={(e) => updPersonal("fullName", e.target.value)} /></Field>
                <Field label="Title"><Input value={data.personal.title} onChange={(e) => updPersonal("title", e.target.value)} placeholder="Senior Frontend Engineer" /></Field>
                <Field label="Email"><Input type="email" value={data.personal.email} onChange={(e) => updPersonal("email", e.target.value)} /></Field>
                <Field label="Phone"><Input value={data.personal.phone} onChange={(e) => updPersonal("phone", e.target.value)} /></Field>
                <Field label="Location"><Input value={data.personal.location} onChange={(e) => updPersonal("location", e.target.value)} /></Field>
                <Field label="Website"><Input value={data.personal.website} onChange={(e) => updPersonal("website", e.target.value)} /></Field>
              </div>
              <Field label="Summary">
                <Textarea rows={3} value={data.personal.summary} onChange={(e) => updPersonal("summary", e.target.value)} placeholder="Brief, punchy professional summary." />
                <Button variant="soft" size="sm" className="mt-2" onClick={enhanceSummary} disabled={enhancing}>
                  {enhancing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />} Polish with AI
                </Button>
              </Field>
            </Section>

            <Section title="Experience" action={<Button variant="ghost" size="sm" onClick={() => upd({ experience: [...data.experience, { id: uid(), company: "", role: "", location: "", startDate: "", endDate: "", bullets: [""] }] })}><Plus className="h-3.5 w-3.5" />Add</Button>}>
              {data.experience.map((e, idx) => (
                <div key={e.id} className="rounded-lg border border-border bg-card p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Role"><Input value={e.role} onChange={(ev) => { const n = [...data.experience]; n[idx] = { ...e, role: ev.target.value }; upd({ experience: n }); }} /></Field>
                    <Field label="Company"><Input value={e.company} onChange={(ev) => { const n = [...data.experience]; n[idx] = { ...e, company: ev.target.value }; upd({ experience: n }); }} /></Field>
                    <Field label="Location"><Input value={e.location} onChange={(ev) => { const n = [...data.experience]; n[idx] = { ...e, location: ev.target.value }; upd({ experience: n }); }} /></Field>
                    <div className="grid grid-cols-2 gap-2">
                      <Field label="Start"><Input value={e.startDate} placeholder="Jan 2022" onChange={(ev) => { const n = [...data.experience]; n[idx] = { ...e, startDate: ev.target.value }; upd({ experience: n }); }} /></Field>
                      <Field label="End"><Input value={e.endDate} placeholder="Present" onChange={(ev) => { const n = [...data.experience]; n[idx] = { ...e, endDate: ev.target.value }; upd({ experience: n }); }} /></Field>
                    </div>
                  </div>
                  <Field label="Bullet points">
                    <div className="space-y-2">
                      {e.bullets.map((b, bi) => (
                        <div key={bi} className="flex gap-2">
                          <Textarea rows={2} value={b} onChange={(ev) => { const n = [...data.experience]; n[idx] = { ...e, bullets: e.bullets.map((x, i) => i === bi ? ev.target.value : x) }; upd({ experience: n }); }} placeholder="Led the redesign of…" />
                          <Button variant="ghost" size="icon" onClick={() => { const n = [...data.experience]; n[idx] = { ...e, bullets: e.bullets.filter((_, i) => i !== bi) }; upd({ experience: n }); }}><Trash2 className="h-3.5 w-3.5" /></Button>
                        </div>
                      ))}
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => { const n = [...data.experience]; n[idx] = { ...e, bullets: [...e.bullets, ""] }; upd({ experience: n }); }}><Plus className="h-3.5 w-3.5" />Bullet</Button>
                        <Button variant="soft" size="sm" onClick={() => enhanceBullets(idx)} disabled={enhancing}>
                          {enhancing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />} Enhance bullets
                        </Button>
                      </div>
                    </div>
                  </Field>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive" onClick={() => upd({ experience: data.experience.filter((_, i) => i !== idx) })}><Trash2 className="h-3.5 w-3.5" /> Remove role</Button>
                </div>
              ))}
            </Section>

            <Section title="Education" action={<Button variant="ghost" size="sm" onClick={() => upd({ education: [...data.education, { id: uid(), school: "", degree: "", field: "", startDate: "", endDate: "" }] })}><Plus className="h-3.5 w-3.5" />Add</Button>}>
              {data.education.map((e, idx) => (
                <div key={e.id} className="rounded-lg border border-border bg-card p-4 grid grid-cols-2 gap-3">
                  <Field label="School"><Input value={e.school} onChange={(ev) => { const n = [...data.education]; n[idx] = { ...e, school: ev.target.value }; upd({ education: n }); }} /></Field>
                  <Field label="Degree"><Input value={e.degree} onChange={(ev) => { const n = [...data.education]; n[idx] = { ...e, degree: ev.target.value }; upd({ education: n }); }} /></Field>
                  <Field label="Field"><Input value={e.field} onChange={(ev) => { const n = [...data.education]; n[idx] = { ...e, field: ev.target.value }; upd({ education: n }); }} /></Field>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Start"><Input value={e.startDate} onChange={(ev) => { const n = [...data.education]; n[idx] = { ...e, startDate: ev.target.value }; upd({ education: n }); }} /></Field>
                    <Field label="End"><Input value={e.endDate} onChange={(ev) => { const n = [...data.education]; n[idx] = { ...e, endDate: ev.target.value }; upd({ education: n }); }} /></Field>
                  </div>
                  <Button variant="ghost" size="sm" className="col-span-2 text-muted-foreground hover:text-destructive" onClick={() => upd({ education: data.education.filter((_, i) => i !== idx) })}><Trash2 className="h-3.5 w-3.5" />Remove</Button>
                </div>
              ))}
            </Section>

            <Section title="Skills">
              <Field label="Skills (comma-separated)">
                <SkillsInput
                  value={data.skills}
                  onChange={(skills) => upd({ skills })}
                  placeholder="React, TypeScript, AWS, Figma"
                />
              </Field>
            </Section>

            <Section title="Projects" action={<Button variant="ghost" size="sm" onClick={() => upd({ projects: [...data.projects, { id: uid(), name: "", description: "", link: "" }] })}><Plus className="h-3.5 w-3.5" />Add</Button>}>
              {data.projects.map((p, idx) => (
                <div key={p.id} className="rounded-lg border border-border bg-card p-4 space-y-3">
                  <Field label="Name"><Input value={p.name} onChange={(ev) => { const n = [...data.projects]; n[idx] = { ...p, name: ev.target.value }; upd({ projects: n }); }} /></Field>
                  <Field label="Link"><Input value={p.link} onChange={(ev) => { const n = [...data.projects]; n[idx] = { ...p, link: ev.target.value }; upd({ projects: n }); }} /></Field>
                  <Field label="Description"><Textarea rows={2} value={p.description} onChange={(ev) => { const n = [...data.projects]; n[idx] = { ...p, description: ev.target.value }; upd({ projects: n }); }} /></Field>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive" onClick={() => upd({ projects: data.projects.filter((_, i) => i !== idx) })}><Trash2 className="h-3.5 w-3.5" />Remove</Button>
                </div>
              ))}
            </Section>
          </div>
        </div>

        <div className="bg-gradient-warm">
          <div className="sticky top-16 max-h-[calc(100vh-4rem)] overflow-auto p-4 md:p-8">
            {template === "classic" ? <ClassicTemplate data={data} /> : <ModernTemplate data={data} />}
          </div>
        </div>
      </div>
    </div>
  );
};

const Section = ({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) => (
  <section className="space-y-3">
    <div className="flex items-center justify-between">
      <h2 className="font-display text-lg font-semibold tracking-tight">{title}</h2>
      {action}
    </div>
    <div className="space-y-3">{children}</div>
  </section>
);
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
    {children}
  </div>
);

const SkillsInput = ({ value, onChange, placeholder }: { value: string[]; onChange: (skills: string[]) => void; placeholder?: string }) => {
  const joined = value.join(", ");
  const [text, setText] = useState(joined);
  useEffect(() => { setText(joined); }, [joined]);
  return (
    <Input
      value={text}
      placeholder={placeholder}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => onChange(text.split(",").map((s) => s.trim()).filter(Boolean))}
    />
  );
};

export default ResumeBuilder;
