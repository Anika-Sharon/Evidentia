
export default function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="bg-[#111d32] border border-slate-800 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <Icon className="text-cyan-400" size={21} />
      </div>

      <h3 className="text-3xl font-bold mt-4">{value}</h3>
      <p className="text-xs text-slate-500 mt-2">{subtitle}</p>
    </div>
  );
}
