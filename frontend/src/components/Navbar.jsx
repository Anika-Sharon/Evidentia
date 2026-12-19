
import { Bell, Search, UserCircle } from "lucide-react";

export default function Navbar() {
  return (
    <header className="h-20 border-b border-slate-800 flex items-center justify-between px-8">
      <div>
        <p className="text-sm text-slate-400">Workspace / Dashboard</p>
        <h2 className="text-xl font-semibold">Overview</h2>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2 bg-[#152238] px-4 py-2 rounded-xl">
          <Search size={17} className="text-slate-400" />
          <input
            placeholder="Search evidence..."
            className="bg-transparent outline-none text-sm w-40"
          />
        </div>

        <Bell className="text-slate-400" size={20} />
        <UserCircle className="text-cyan-400" size={27} />
      </div>
    </header>
  );
}
