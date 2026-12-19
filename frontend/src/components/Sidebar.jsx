
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderOpen,
  MessageSquareText,
  AlertTriangle,
  Network,
  Clock3,
  ShieldCheck,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/" },
  { name: "Evidence Repository", icon: FolderOpen, path: "/evidence" },
  { name: "Forensic Query", icon: MessageSquareText, path: "/query" },
  { name: "Contradictions", icon: AlertTriangle, path: "/contradictions" },
  { name: "Evidence Graph", icon: Network, path: "/graph" },
  { name: "Timeline", icon: Clock3, path: "/timeline" },
];

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-[#101a2d] border-r border-slate-800 p-5 flex flex-col shrink-0">
      <div className="flex items-center gap-3 mb-12">
        <div className="bg-cyan-500/15 p-2 rounded-xl">
          <ShieldCheck className="text-cyan-400" size={25} />
        </div>
        <div>
          <h1 className="text-xl font-bold">EVIDENTIA</h1>
          <p className="text-xs text-slate-400">Forensic Intelligence</p>
        </div>
      </div>

      <p className="text-xs uppercase tracking-widest text-slate-500 mb-4">
        Workspace
      </p>

      <nav className="space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                  isActive
                    ? "bg-cyan-500/10 text-cyan-400"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`
              }
            >
              <Icon size={19} />
              <span className="text-sm">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto border border-slate-800 rounded-xl p-4">
        <p className="text-xs text-slate-400">ACTIVE CASE</p>
        <p className="font-semibold mt-2">CASE-001</p>
        <p className="text-xs text-slate-500 mt-1">
          Midnight Warehouse Incident
        </p>
      </div>
    </aside>
  );
}
