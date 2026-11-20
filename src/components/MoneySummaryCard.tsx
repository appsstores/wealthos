type MoneySummaryCardProps = {
  title: string;
  value: string;
};

export default function MoneySummaryCard({
  title,
  value,
}: MoneySummaryCardProps) {
  return (
    <div className="min-w-0 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 transition hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10 sm:p-6">
      <p className="truncate text-sm uppercase tracking-wide text-neutral-400">
        {title}
      </p>
      <h2 className="mt-3 break-words text-2xl font-bold text-green-400 sm:text-3xl">
        {value}
      </h2>
    </div>
  );
}
