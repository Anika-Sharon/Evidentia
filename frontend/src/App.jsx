
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import EvidenceRepository from "./pages/EvidenceRepository";
import ForensicQuery from "./pages/ForensicQuery";
import Contradictions from "./pages/Contradictions";
import EvidenceGraphPage from "./pages/EvidenceGraphPage";
import TimelinePage from "./pages/TimelinePage";

function Layout() {
  return (
    <div className="flex min-h-screen bg-[#0b1120] text-white">
      <Sidebar />

      <main className="flex-1 min-w-0">
        <Navbar />

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/evidence" element={<EvidenceRepository />} />
          <Route path="/query" element={<ForensicQuery />} />
          <Route path="/contradictions" element={<Contradictions />} />
          <Route path="/graph" element={<EvidenceGraphPage />} />
          <Route path="/timeline" element={<TimelinePage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
