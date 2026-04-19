import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import Index from "./pages/Index.tsx";
import Resumes from "./pages/Resumes.tsx";
import ResumeBuilder from "./pages/ResumeBuilder.tsx";
import Portfolios from "./pages/Portfolios.tsx";
import PortfolioBuilder from "./pages/PortfolioBuilder.tsx";
import Interview from "./pages/Interview.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/resumes" element={<Resumes />} />
          <Route path="/resume" element={<ResumeBuilder />} />
          <Route path="/resume/:id" element={<ResumeBuilder />} />
          <Route path="/portfolios" element={<Portfolios />} />
          <Route path="/portfolio" element={<PortfolioBuilder />} />
          <Route path="/portfolio/:id" element={<PortfolioBuilder />} />
          <Route path="/interview" element={<Interview />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
