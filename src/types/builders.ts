// Shared TypeScript types for resume & portfolio data shapes (stored as JSONB)

export type ResumeData = {
  personal: {
    fullName: string;
    title: string;
    email: string;
    phone: string;
    location: string;
    website: string;
    summary: string;
  };
  experience: Array<{
    id: string;
    company: string;
    role: string;
    location: string;
    startDate: string;
    endDate: string;
    bullets: string[];
  }>;
  education: Array<{
    id: string;
    school: string;
    degree: string;
    field: string;
    startDate: string;
    endDate: string;
  }>;
  skills: string[];
  projects: Array<{ id: string; name: string; description: string; link: string }>;
};

export const emptyResume: ResumeData = {
  personal: { fullName: "", title: "", email: "", phone: "", location: "", website: "", summary: "" },
  experience: [],
  education: [],
  skills: [],
  projects: [],
};

export type PortfolioData = {
  name: string;
  headline: string;
  bio: string;
  email: string;
  location: string;
  links: { label: string; url: string }[];
  skills: string[];
  projects: Array<{ id: string; name: string; description: string; link: string; tags: string[] }>;
};

export const emptyPortfolio: PortfolioData = {
  name: "",
  headline: "",
  bio: "",
  email: "",
  location: "",
  links: [],
  skills: [],
  projects: [],
};
