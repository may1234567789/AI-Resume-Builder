import { useEffect, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, MessageSquare, Send, Sparkles } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTED_ROLES = ["Frontend Engineer", "Backend Engineer", "Full-stack Engineer", "Data Analyst", "Product Manager", "UX Designer", "Java Developer", "DevOps Engineer"];

const Interview = () => {
  const [role, setRole] = useState("");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const startSession = (selectedRole: string) => {
    if (!selectedRole.trim()) return toast.error("Pick a role first");
    setRole(selectedRole);
    setStarted(true);
    setMessages([]);
    setQuestionsAnswered(0);
    streamReply([], { role: selectedRole, difficulty, kickoff: true });
  };

  const streamReply = async (history: Msg[], opts?: { role?: string; difficulty?: string; kickoff?: boolean }) => {
    setStreaming(true);
    setMessages((m) => [...m, { role: "assistant", content: "" }]);
    let acc = "";
    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/interview-chat`;
      const resp = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: history,
          role: opts?.role ?? role,
          difficulty: opts?.difficulty ?? difficulty,
          kickoff: opts?.kickoff ?? false,
        }),
      });
      if (resp.status === 429) { toast.error("Rate limit. Wait a moment."); throw new Error("rate"); }
      if (resp.status === 402) { toast.error("AI credits exhausted."); throw new Error("credits"); }
      if (!resp.ok || !resp.body) throw new Error("stream failed");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let done = false;
      while (!done) {
        const { done: d, value } = await reader.read();
        if (d) break;
        buf += decoder.decode(value, { stream: true });
        let idx;
        while ((idx = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, idx);
          buf = buf.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const j = line.slice(6).trim();
          if (j === "[DONE]") { done = true; break; }
          try {
            const p = JSON.parse(j);
            const c = p.choices?.[0]?.delta?.content;
            if (c) {
              acc += c;
              setMessages((m) => m.map((msg, i) => i === m.length - 1 ? { ...msg, content: acc } : msg));
            }
          } catch { buf = line + "\n" + buf; break; }
        }
      }
    } catch (e) {
      setMessages((m) => m.slice(0, -1));
    } finally {
      setStreaming(false);
      if (!opts?.kickoff) setQuestionsAnswered((q) => q + 1);
    }
  };

  const send = () => {
    if (!input.trim() || streaming) return;
    const userMsg: Msg = { role: "user", content: input.trim() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    streamReply(next);
  };

  const reset = () => { setStarted(false); setMessages([]); setRole(""); setQuestionsAnswered(0); };

  if (!started) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container max-w-2xl py-16 md:py-24">
          <div className="text-center animate-fade-up">
            <div className="mx-auto mb-6 grid h-14 w-14 place-items-center rounded-full bg-accent-soft text-accent">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h1 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">Interview prep</h1>
            <p className="mt-3 text-muted-foreground">Choose a role and difficulty. We'll ask one question at a time and give you feedback.</p>
          </div>

          <div className="mt-12 space-y-6 rounded-xl border border-border bg-card p-6 shadow-soft">
            <div className="space-y-2">
              <Label>Target role</Label>
              <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Senior Backend Engineer" />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTED_ROLES.map((r) => (
                  <button key={r} type="button" onClick={() => setRole(r)} className="rounded-full border border-border bg-secondary/50 px-3 py-1 text-xs transition-smooth hover:border-accent/40 hover:bg-accent-soft hover:text-accent">{r}</button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Difficulty</Label>
              <Tabs value={difficulty} onValueChange={(v) => setDifficulty(v as any)}>
                <TabsList className="w-full">
                  <TabsTrigger value="easy" className="flex-1">Easy</TabsTrigger>
                  <TabsTrigger value="medium" className="flex-1">Medium</TabsTrigger>
                  <TabsTrigger value="hard" className="flex-1">Hard</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <Button variant="ember" size="lg" className="w-full" onClick={() => startSession(role)}>
              <Sparkles className="h-4 w-4" /> Begin practice
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <div className="border-b border-border">
        <div className="container flex h-14 items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-display text-base font-semibold">{role}</span>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs capitalize text-muted-foreground">{difficulty}</span>
            <span className="text-xs text-muted-foreground">{questionsAnswered} answered</span>
          </div>
          <Button variant="ghost" size="sm" onClick={reset}>End session</Button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="container max-w-2xl space-y-6 py-8">
          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
              <div className={
                m.role === "user"
                  ? "max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-primary-foreground"
                  : "max-w-[90%] rounded-2xl rounded-bl-md bg-card border border-border px-5 py-4 leading-relaxed shadow-soft"
              }>
                <div className="whitespace-pre-wrap text-[15px]">{m.content || (streaming && i === messages.length - 1 ? "…" : "")}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border bg-background/95 backdrop-blur">
        <div className="container max-w-2xl py-4">
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your answer…"
              disabled={streaming}
              className="h-11"
            />
            <Button type="submit" variant="ember" size="lg" disabled={streaming || !input.trim()}>
              {streaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Interview;
