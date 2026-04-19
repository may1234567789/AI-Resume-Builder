import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ArrowLeft, Plus, Trash2, Eye, Pencil } from "lucide-react";
import { PortfolioData, emptyPortfolio } from "@/types/builders";
import { getPortfolio, upsertPortfolio, createPortfolio, SavedPortfolio } from "@/lib/storage";
import { PortfolioPreview } from "@/components/portfolio/PortfolioPreview";

const uid = () => crypto.randomUUID();

const PortfolioBuilder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [template, setTemplate] = useState<"developer" | "designer">("developer");
  const [data, setData] = useState<PortfolioData>(emptyPortfolio);
  const [title, setTitle] = useState("Untitled Portfolio");
  const [portfolioId, setPortfolioId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<"edit" | "preview">("edit");

  useEffect(() => {
    let item: SavedPortfolio | null = id ? getPortfolio(id) : null;
    if (!item) {
      item = createPortfolio();
      navigate(`/portfolio/${item.id}`, { replace: true });
    }
    setPortfolioId(item.id);
    setTitle(item.title);
    setTemplate(item.template);
    setData({ ...emptyPortfolio, ...item.data });
    setHydrated(true);
  }, [id, navigate]);

  useEffect(() => {
    if (!hydrated || !portfolioId) return;
    upsertPortfolio({ id: portfolioId, title, template, data, updatedAt: Date.now() });
  }, [data, template, title, portfolioId, hydrated]);

  const upd = (patch: Partial<PortfolioData>) => setData((d) => ({ ...d, ...patch }));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="border-b border-border">
        <div className="container flex h-14 items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Button asChild variant="ghost" size="sm"><Link to="/portfolios"><ArrowLeft className="h-4 w-4" /></Link></Button>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-8 max-w-xs border-0 bg-transparent px-2 font-display text-base font-semibold focus-visible:bg-secondary/40"
            />
            <span className="hidden sm:inline text-xs text-muted-foreground">Auto-saved</span>
          </div>
          <div className="flex items-center gap-2">
            <Tabs value={view} onValueChange={(v) => setView(v as any)}>
              <TabsList>
                <TabsTrigger value="edit"><Pencil className="h-3.5 w-3.5 mr-1.5" />Edit</TabsTrigger>
                <TabsTrigger value="preview"><Eye className="h-3.5 w-3.5 mr-1.5" />Preview</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(JSON.stringify(data, null, 2)); toast.success("Portfolio data copied to clipboard"); }}>
              Copy data
            </Button>
          </div>
        </div>
      </div>

      {view === "preview" ? (
        <PortfolioPreview data={data} template={template} />
      ) : (
        <div className="container max-w-3xl space-y-8 py-10">
          <Tabs value={template} onValueChange={(v) => setTemplate(v as any)}>
            <TabsList>
              <TabsTrigger value="developer">Developer</TabsTrigger>
              <TabsTrigger value="designer">Designer</TabsTrigger>
            </TabsList>
          </Tabs>

          <Section title="About">
            <Field label="Name"><Input value={data.name} onChange={(e) => upd({ name: e.target.value })} /></Field>
            <Field label="Headline"><Input value={data.headline} onChange={(e) => upd({ headline: e.target.value })} placeholder="Frontend engineer building thoughtful interfaces" /></Field>
            <Field label="Bio"><Textarea rows={4} value={data.bio} onChange={(e) => upd({ bio: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Email"><Input type="email" value={data.email} onChange={(e) => upd({ email: e.target.value })} /></Field>
              <Field label="Location"><Input value={data.location} onChange={(e) => upd({ location: e.target.value })} /></Field>
            </div>
          </Section>

          <Section title="Links" action={<Button variant="ghost" size="sm" onClick={() => upd({ links: [...data.links, { label: "", url: "" }] })}><Plus className="h-3.5 w-3.5" />Add</Button>}>
            {data.links.map((l, i) => (
              <div key={i} className="grid grid-cols-[1fr_2fr_auto] gap-2">
                <Input placeholder="GitHub" value={l.label} onChange={(e) => upd({ links: data.links.map((x, j) => j === i ? { ...x, label: e.target.value } : x) })} />
                <Input placeholder="https://…" value={l.url} onChange={(e) => upd({ links: data.links.map((x, j) => j === i ? { ...x, url: e.target.value } : x) })} />
                <Button variant="ghost" size="icon" onClick={() => upd({ links: data.links.filter((_, j) => j !== i) })}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            ))}
          </Section>

          <Section title="Skills">
            <Field label="Skills (comma-separated)">
              <PortfolioSkillsInput
                value={data.skills}
                onChange={(skills) => upd({ skills })}
                placeholder="React, TypeScript, Figma"
              />
            </Field>
          </Section>

          <Section title="Projects" action={<Button variant="ghost" size="sm" onClick={() => upd({ projects: [...data.projects, { id: uid(), name: "", description: "", link: "", tags: [] }] })}><Plus className="h-3.5 w-3.5" />Add</Button>}>
            {data.projects.map((p, i) => (
              <div key={p.id} className="space-y-2 rounded-lg border border-border bg-card p-4">
                <Field label="Name"><Input value={p.name} onChange={(e) => upd({ projects: data.projects.map((x, j) => j === i ? { ...x, name: e.target.value } : x) })} /></Field>
                <Field label="Description"><Textarea rows={2} value={p.description} onChange={(e) => upd({ projects: data.projects.map((x, j) => j === i ? { ...x, description: e.target.value } : x) })} /></Field>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Link"><Input value={p.link} onChange={(e) => upd({ projects: data.projects.map((x, j) => j === i ? { ...x, link: e.target.value } : x) })} /></Field>
                  <Field label="Tags (comma-separated)"><Input value={p.tags.join(", ")} onChange={(e) => upd({ projects: data.projects.map((x, j) => j === i ? { ...x, tags: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) } : x) })} /></Field>
                </div>
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive" onClick={() => upd({ projects: data.projects.filter((_, j) => j !== i) })}><Trash2 className="h-3.5 w-3.5" />Remove</Button>
              </div>
            ))}
          </Section>
        </div>
      )}
    </div>
  );
};

const Section = ({ title, action, children }: any) => (
  <section className="space-y-3">
    <div className="flex items-center justify-between">
      <h2 className="font-display text-lg font-semibold tracking-tight">{title}</h2>
      {action}
    </div>
    <div className="space-y-3">{children}</div>
  </section>
);
const Field = ({ label, children }: any) => (
  <div className="space-y-1.5">
    <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
    {children}
  </div>
);

const PortfolioSkillsInput = ({ value, onChange, placeholder }: { value: string[]; onChange: (skills: string[]) => void; placeholder?: string }) => {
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

export default PortfolioBuilder;
