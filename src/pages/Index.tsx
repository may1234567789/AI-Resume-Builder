import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowRight, FileText, Globe, MessageSquare, Sparkles, CheckCircle2 } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-warm opacity-60 -z-10" />
        <div className="container py-24 md:py-36">
          <div className="mx-auto max-w-3xl text-center animate-fade-up">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-4 py-1.5 text-xs text-muted-foreground backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              AI-powered career toolkit
            </div>
            <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl text-balance">
              Land the role.
              <br />
              <span className="italic text-accent">Polished</span> in minutes.
            </h1>
            <p className="mx-auto mt-7 max-w-xl text-lg text-muted-foreground text-balance">
              Craft a standout resume, ship a portfolio, and rehearse interviews — all in one quiet, considered place. No sign-up needed.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="xl" variant="ember">
                <Link to="/resumes">Build my resume <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild size="xl" variant="outline">
                <Link to="/interview">Practice interviews</Link>
              </Button>
            </div>
            <p className="mt-5 text-xs text-muted-foreground">Free to use. Your work is saved in your browser.</p>
          </div>
        </div>
      </section>

      <section className="container py-20 md:py-28">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-accent">Three tools, one workflow</p>
          <h2 className="font-display text-4xl font-semibold tracking-tight md:text-5xl text-balance">
            Everything you need, nothing you don't.
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: FileText, title: "Resume Builder", body: "AI-enhanced writing, ATS scoring, and clean templates that print beautifully.", to: "/resumes" },
            { icon: Globe, title: "Portfolio Builder", body: "Pick a template, fill the blanks, share your live preview link.", to: "/portfolios" },
            { icon: MessageSquare, title: "Interview Prep", body: "Role-specific questions with thoughtful AI feedback on every answer.", to: "/interview" },
          ].map((f, i) => (
            <Link
              to={f.to}
              key={f.title}
              className="group relative overflow-hidden rounded-xl border border-border bg-card p-8 shadow-soft transition-smooth hover:-translate-y-1 hover:border-accent/40 hover:shadow-elegant"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="mb-6 grid h-11 w-11 place-items-center rounded-lg bg-accent-soft text-accent transition-smooth group-hover:bg-accent group-hover:text-accent-foreground">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-2xl font-semibold tracking-tight">{f.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              <div className="mt-6 flex items-center text-sm font-medium text-accent opacity-0 transition-smooth group-hover:opacity-100">
                Open <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-secondary/30">
        <div className="container py-20 md:py-28">
          <div className="grid items-center gap-16 md:grid-cols-2">
            <div>
              <h2 className="font-display text-4xl font-semibold tracking-tight md:text-5xl text-balance">
                Built for job seekers who <em className="text-accent not-italic">care about details</em>.
              </h2>
              <p className="mt-6 max-w-md text-muted-foreground">
                Most resume tools treat your career like a form to fill. Polish helps you write like a person — and lets AI sharpen the parts that need it.
              </p>
            </div>
            <ul className="space-y-5">
              {[
                "AI rewrites every bullet for impact, not buzzwords",
                "ATS scoring with concrete, actionable suggestions",
                "Live portfolio preview you can share",
                "Practice interviews tailored to your target role",
                "No accounts. No friction. Just polish.",
              ].map((line) => (
                <li key={line} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-accent" />
                  <span className="text-foreground">{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container py-24 text-center">
        <h2 className="font-display text-4xl font-semibold tracking-tight md:text-5xl text-balance">
          Your next chapter is one polish away.
        </h2>
        <Button asChild size="xl" variant="ember" className="mt-10">
          <Link to="/resumes">Start now <ArrowRight className="h-4 w-4" /></Link>
        </Button>
      </section>

      <footer className="border-t border-border py-10">
        <div className="container text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Polish — built with care.
        </div>
      </footer>
    </div>
  );
};

export default Index;
