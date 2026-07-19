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
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 shadow-lg hover:border-blue-500 transition-all duration-300">

      <p className="text-sm text-neutral-400">
        {title}
      </p>

      <h2 className="mt-3 text-3xl font-bold text-white">
        {value}
      </h2>

      <p className="mt-2 text-sm text-neutral-500">
        {subtitle}
      </p>

    </div>
  );
}