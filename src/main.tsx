import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import Home from "./pages/Home.tsx";
import BlogComingSoon from "./pages/BlogComingSoon.tsx";
import ThemeToggle from "./components/ThemeToggle.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <div className="fixed right-4 top-4 z-50">
        <ThemeToggle />
      </div>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* Reserved for the markdown blog (later phase). */}
        <Route path="/blog" element={<BlogComingSoon />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
