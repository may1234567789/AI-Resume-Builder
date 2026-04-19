import { Mail, MapPin, ArrowUpRight } from "lucide-react";
import { PortfolioData } from "@/types/builders";

export const PortfolioPreview = ({ data, template }: { data: PortfolioData; template: "developer" | "designer" }) =>
  template === "developer" ? <DeveloperTemplate data={data} /> : <DesignerTemplate data={data} />;

const DeveloperTemplate = ({ data }: { data: PortfolioData }) => (
  <div className="min-h-[calc(100vh-7.5rem)] bg-background text-foreground">
    <div className="container max-w-3xl py-20 md:py-32">
      <div className="animate-fade-up">
        <p className="mb-3 font-mono text-xs text-accent">$ whoami</p>
        <h1 className="font-display text-5xl font-semibold tracking-tight md:text-6xl">{data.name || "Anonymous"}</h1>
        {data.headline && <p className="mt-3 text-xl text-muted-foreground">{data.headline}</p>}
        {data.bio && <p className="mt-8 max-w-xl text-base leading-relaxed">{data.bio}</p>}

        <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted-foreground">
          {data.email && <a href={`mailto:${data.email}`} className="inline-flex items-center gap-1.5 hover:text-accent"><Mail className="h-3.5 w-3.5" />{data.email}</a>}
          {data.location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{data.location}</span>}
          {data.links.map((l, i) => l.url && (
            <a key={i} href={l.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-accent">
              {l.label || l.url} <ArrowUpRight className="h-3 w-3" />
            </a>
          ))}
        </div>
      </div>

      {data.skills.length > 0 && (
        <section className="mt-20 animate-fade-up">
          <p className="mb-4 font-mono text-xs text-accent">$ skills</p>
          <div className="flex flex-wrap gap-2">
            {data.skills.map((s) => <span key={s} className="rounded-md border border-border bg-card px-3 py-1 text-sm">{s}</span>)}
          </div>
        </section>
      )}

      {data.projects.length > 0 && (
        <section className="mt-20 animate-fade-up">
          <p className="mb-6 font-mono text-xs text-accent">$ projects</p>
          <div className="space-y-4">
            {data.projects.map((p) => (
              <a key={p.id} href={p.link || "#"} target="_blank" rel="noreferrer" className="group block rounded-xl border border-border bg-card p-6 transition-smooth hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-elegant">
                <div className="flex items-start justify-between">
                  <h3 className="font-display text-xl font-semibold tracking-tight">{p.name}</h3>
                  {p.link && <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-smooth group-hover:text-accent" />}
                </div>
                {p.description && <p className="mt-2 text-sm text-muted-foreground">{p.description}</p>}
                {p.tags.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{p.tags.map((t) => <span key={t} className="rounded bg-secondary px-2 py-0.5 text-xs">{t}</span>)}</div>}
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  </div>
);

const DesignerTemplate = ({ data }: { data: PortfolioData }) => (
  <div className="min-h-[calc(100vh-7.5rem)] bg-gradient-warm">
    <div className="container max-w-4xl py-20 md:py-28">
      <header className="animate-fade-up">
        <h1 className="font-display text-6xl font-semibold leading-[1.05] tracking-tight md:text-8xl text-balance">
          {data.name || "Anonymous"}
        </h1>
        {data.headline && <p className="mt-6 max-w-2xl font-display text-2xl italic text-accent md:text-3xl">{data.headline}</p>}
      </header>

      <div className="mt-16 grid gap-12 md:grid-cols-3">
        <aside className="md:col-span-1 space-y-6 text-sm">
          {data.bio && <p className="leading-relaxed text-foreground">{data.bio}</p>}
          <div className="space-y-1.5 text-muted-foreground">
            {data.email && <a href={`mailto:${data.email}`} className="block hover:text-accent">{data.email}</a>}
            {data.location && <p>{data.location}</p>}
            {data.links.map((l, i) => l.url && <a key={i} href={l.url} target="_blank" rel="noreferrer" className="block hover:text-accent">↗ {l.label || l.url}</a>)}
          </div>
          {data.skills.length > 0 && (
            <div>
              <p className="mb-2 text-xs uppercase tracking-[0.18em] text-accent">Skills</p>
              <p className="text-foreground">{data.skills.join(" · ")}</p>
            </div>
          )}
        </aside>

        <div className="md:col-span-2 space-y-8">
          {data.projects.map((p, i) => (
            <article key={p.id} className="border-b border-border pb-8 last:border-0">
              <p className="mb-1 text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="font-display text-3xl font-semibold tracking-tight">{p.name}</h3>
              {p.description && <p className="mt-3 text-foreground">{p.description}</p>}
              {p.link && <a href={p.link} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">View project <ArrowUpRight className="h-3.5 w-3.5" /></a>}
            </article>
          ))}
        </div>
      </div>
    </div>
  </div>
);
