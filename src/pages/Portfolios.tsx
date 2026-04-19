import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Globe, Plus, Trash2, Pencil, ArrowLeft } from "lucide-react";
import { listPortfolios, createPortfolio, deletePortfolio, SavedPortfolio } from "@/lib/storage";
import { toast } from "sonner";

const Portfolios = () => {
  const [items, setItems] = useState<SavedPortfolio[]>([]);
  const navigate = useNavigate();

  const refresh = () => setItems(listPortfolios());
  useEffect(() => { refresh(); }, []);

  const handleNew = () => {
    const p = createPortfolio();
    navigate(`/portfolio/${p.id}`);
  };

  const handleDelete = (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    deletePortfolio(id);
    refresh();
    toast.success("Portfolio deleted");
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
            <h1 className="font-display text-4xl font-semibold tracking-tight">Your portfolios</h1>
            <p className="mt-2 text-sm text-muted-foreground">All saved locally in your browser.</p>
          </div>
          <Button variant="ember" onClick={handleNew}><Plus className="h-4 w-4" /> New portfolio</Button>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
            <Globe className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-4 font-display text-lg">No portfolios yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Create your first portfolio to get started.</p>
            <Button variant="ember" className="mt-6" onClick={handleNew}><Plus className="h-4 w-4" /> Create portfolio</Button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((p) => (
              <div key={p.id} className="group rounded-xl border border-border bg-card p-5 transition-smooth hover:border-accent/40 hover:shadow-elegant">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-display text-lg font-semibold tracking-tight">{p.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {p.template} · updated {new Date(p.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id, p.title)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <Button asChild variant="soft" size="sm" className="mt-4 w-full">
                  <Link to={`/portfolio/${p.id}`}><Pencil className="h-3.5 w-3.5" /> Open & edit</Link>
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Portfolios;
