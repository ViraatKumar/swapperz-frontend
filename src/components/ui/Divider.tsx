export default function Divider({ label = 'or' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-px bg-zinc-800" />
      <span className="text-xs text-zinc-600">{label}</span>
      <div className="flex-1 h-px bg-zinc-800" />
    </div>
  );
}
