type Accent = "cyan" | "green" | "rose" | "amber";

type DashboardCardProps = {
  title: string;
  value: string;
  subtitle: string;
  accent?: Accent;
};

// Full class names are written out literally so Tailwind picks them up.
const ACCENTS: Record<
  Accent,
  { card: string; label: string; value: string; hover: string }
> = {
  cyan: {
    card: "border-cyan-500/40 bg-cyan-950/30",
    label: "text-cyan-300",
    value: "text-cyan-300",
    hover: "hover:border-cyan-400",
  },
  green: {
    card: "border-green-500/40 bg-green-950/30",
    label: "text-green-300",
    value: "text-green-300",
    hover: "hover:border-green-400",
  },
  rose: {
    card: "border-rose-500/40 bg-rose-950/30",
    label: "text-rose-300",
    value: "text-rose-300",
    hover: "hover:border-rose-400",
  },
  amber: {
    card: "border-amber-500/40 bg-amber-950/30",
    label: "text-amber-300",
    value: "text-amber-300",
    hover: "hover:border-amber-400",
  },
};

export default function DashboardCard({
  title,
  value,
  subtitle,
  accent = "cyan",
}: DashboardCardProps) {
  const a = ACCENTS[accent];
  return (
    <div
      className={`min-w-0 cursor-default select-none rounded-2xl border p-5 shadow-lg transition-all duration-300 sm:p-6 ${a.card} ${a.hover}`}
    >
      <p className={`truncate text-sm font-semibold ${a.label}`}>{title}</p>
      <h2 className={`mt-3 break-words text-2xl font-bold sm:text-3xl ${a.value}`}>
        {value}
      </h2>
      <p className="mt-2 text-sm text-neutral-400">{subtitle}</p>
    </div>
  );
}
