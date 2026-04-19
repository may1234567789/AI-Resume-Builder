import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const onApp = location.pathname !== "/" && !location.pathname.startsWith("/portfolio/view");

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md no-print">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground transition-smooth group-hover:bg-accent">
            <FileText className="h-4 w-4" />
          </div>
          <span className="font-display text-xl font-semibold tracking-tight">Polish</span>
        </Link>
        {onApp && (
          <nav className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => navigate("/resumes")}>Resumes</Button>
            <Button variant="ghost" size="sm" onClick={() => navigate("/portfolios")}>Portfolios</Button>
            <Button variant="ghost" size="sm" onClick={() => navigate("/interview")}>Interview</Button>
          </nav>
        )}
      </div>
    </header>
  );
};
