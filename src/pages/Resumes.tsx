import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { FileText, Plus, Trash2, Pencil, ArrowLeft } from "lucide-react";
import { listResumes, createResume, deleteResume, SavedResume } from "@/lib/storage";
import { toast } from "sonner";

const Resumes = () => {
  const [items, setItems] = useState<SavedResume[]>([]);
  const navigate = useNavigate();

  const refresh = () => setItems(listResumes());
  useEffect(() => { refresh(); }, []);

  const handleNew = () => {
    const r = createResume();
    navigate(`/resume/${r.id}`);
  };

  const handleDelete = (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    deleteResume(id);
    refresh();
    toast.success("Resume deleted");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container max-w-4xl py-12">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <Button asChild variant="ghost" size="sm" className="mb-3 -ml-3">
              <Link to="/"><ArrowLeft className="h-4 w-4" /> Home</Link>
            </Button>
            <h1 className="font-display text-4xl font-semibold tracking-tight">Your resumes</h1>
            <p className="mt-2 text-sm text-muted-foreground">All saved locally in your browser.</p>
          </div>
          <Button variant="ember" onClick={handleNew}><Plus className="h-4 w-4" /> New resume</Button>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
            <FileText className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-4 font-display text-lg">No resumes yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Create your first resume to get started.</p>
            <Button variant="ember" className="mt-6" onClick={handleNew}><Plus className="h-4 w-4" /> Create resume</Button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((r) => (
              <div key={r.id} className="group rounded-xl border border-border bg-card p-5 transition-smooth hover:border-accent/40 hover:shadow-elegant">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-display text-lg font-semibold tracking-tight">{r.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {r.template} · updated {new Date(r.updatedAt).toLocaleDateString()}
                      {r.score !== null && ` · ATS ${r.score}/100`}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(r.id, r.title)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <Button asChild variant="soft" size="sm" className="mt-4 w-full">
                  <Link to={`/resume/${r.id}`}><Pencil className="h-3.5 w-3.5" /> Open & edit</Link>
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Resumes;
