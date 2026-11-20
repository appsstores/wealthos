type DashboardCardProps = {
  title: string;
  value: string;
  subtitle: string;
};

export default function DashboardCard({
  title,
  value,
  subtitle,
}: DashboardCardProps) {
  return (
    <div className="min-w-0 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 shadow-lg transition-all duration-300 hover:border-blue-500 sm:p-6">
      <p className="truncate text-sm text-neutral-400">{title}</p>
      <h2 className="mt-3 break-words text-2xl font-bold text-white sm:text-3xl">
        {value}
      </h2>
      <p className="mt-2 text-sm text-neutral-500">{subtitle}</p>
    </div>
  );
}
