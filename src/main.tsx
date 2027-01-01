import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import Home from "./pages/Home.tsx";
import ThemeToggle from "./components/ThemeToggle.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <div className="fixed right-4 top-4 z-50">
        <ThemeToggle />
      </div>
      <Routes>
        <Route path="/" element={<Home />} />
        {/* The blog at /blog is built from blog/ and is not part of this app */}
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
