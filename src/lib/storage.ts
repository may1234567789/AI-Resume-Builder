import { ResumeData, PortfolioData, emptyResume, emptyPortfolio } from "@/types/builders";

// ============= New multi-item storage =============
export type SavedResume = {
  id: string;
  title: string;
  template: "classic" | "modern";
  data: ResumeData;
  score: number | null;
  feedback: any;
  updatedAt: number;
};

export type SavedPortfolio = {
  id: string;
  title: string;
  template: "developer" | "designer";
  data: PortfolioData;
  updatedAt: number;
};

const RESUMES_KEY = "polish.resumes";
const PORTFOLIOS_KEY = "polish.portfolios";

// Legacy single-item keys (for migration)
const LEGACY_RESUME = "polish.resume";
const LEGACY_RESUME_META = "polish.resume.meta";
const LEGACY_PORTFOLIO = "polish.portfolio";
const LEGACY_PORTFOLIO_META = "polish.portfolio.meta";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

// ---------- Resumes ----------
export const listResumes = (): SavedResume[] => {
  try {
    const raw = localStorage.getItem(RESUMES_KEY);
    if (raw) {
      const arr = JSON.parse(raw) as SavedResume[];
      return Array.isArray(arr) ? arr.sort((a, b) => b.updatedAt - a.updatedAt) : [];
    }
    // Migrate legacy single resume
    const legacy = localStorage.getItem(LEGACY_RESUME);
    if (legacy) {
      const data = JSON.parse(legacy) as ResumeData;
      const meta = JSON.parse(localStorage.getItem(LEGACY_RESUME_META) || "{}");
      const item: SavedResume = {
        id: uid(),
        title: data?.personal?.fullName ? `${data.personal.fullName}'s Resume` : "Untitled Resume",
        template: meta.template ?? "classic",
        data: { ...emptyResume, ...data },
        score: typeof meta.score === "number" ? meta.score : null,
        feedback: meta.feedback ?? null,
        updatedAt: Date.now(),
      };
      localStorage.setItem(RESUMES_KEY, JSON.stringify([item]));
      return [item];
    }
    return [];
  } catch {
    return [];
  }
};

export const getResume = (id: string): SavedResume | null =>
  listResumes().find((r) => r.id === id) ?? null;

export const upsertResume = (resume: SavedResume) => {
  const all = listResumes().filter((r) => r.id !== resume.id);
  all.unshift({ ...resume, updatedAt: Date.now() });
  localStorage.setItem(RESUMES_KEY, JSON.stringify(all));
};

export const deleteResume = (id: string) => {
  const all = listResumes().filter((r) => r.id !== id);
  localStorage.setItem(RESUMES_KEY, JSON.stringify(all));
};

export const createResume = (title = "Untitled Resume"): SavedResume => {
  const item: SavedResume = {
    id: uid(),
    title,
    template: "classic",
    data: emptyResume,
    score: null,
    feedback: null,
    updatedAt: Date.now(),
  };
  upsertResume(item);
  return item;
};

// ---------- Portfolios ----------
export const listPortfolios = (): SavedPortfolio[] => {
  try {
    const raw = localStorage.getItem(PORTFOLIOS_KEY);
    if (raw) {
      const arr = JSON.parse(raw) as SavedPortfolio[];
      return Array.isArray(arr) ? arr.sort((a, b) => b.updatedAt - a.updatedAt) : [];
    }
    const legacy = localStorage.getItem(LEGACY_PORTFOLIO);
    if (legacy) {
      const data = JSON.parse(legacy) as PortfolioData;
      const meta = JSON.parse(localStorage.getItem(LEGACY_PORTFOLIO_META) || "{}");
      const item: SavedPortfolio = {
        id: uid(),
        title: data?.name ? `${data.name}'s Portfolio` : "Untitled Portfolio",
        template: meta.template ?? "developer",
        data: { ...emptyPortfolio, ...data },
        updatedAt: Date.now(),
      };
      localStorage.setItem(PORTFOLIOS_KEY, JSON.stringify([item]));
      return [item];
    }
    return [];
  } catch {
    return [];
  }
};

export const getPortfolio = (id: string): SavedPortfolio | null =>
  listPortfolios().find((p) => p.id === id) ?? null;

export const upsertPortfolio = (portfolio: SavedPortfolio) => {
  const all = listPortfolios().filter((p) => p.id !== portfolio.id);
  all.unshift({ ...portfolio, updatedAt: Date.now() });
  localStorage.setItem(PORTFOLIOS_KEY, JSON.stringify(all));
};

export const deletePortfolio = (id: string) => {
  const all = listPortfolios().filter((p) => p.id !== id);
  localStorage.setItem(PORTFOLIOS_KEY, JSON.stringify(all));
};

export const createPortfolio = (title = "Untitled Portfolio"): SavedPortfolio => {
  const item: SavedPortfolio = {
    id: uid(),
    title,
    template: "developer",
    data: emptyPortfolio,
    updatedAt: Date.now(),
  };
  upsertPortfolio(item);
  return item;
};
