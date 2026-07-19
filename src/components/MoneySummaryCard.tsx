type MoneySummaryCardProps = {
  title: string;
  value: string;
};

export default function MoneySummaryCard({
  title,
  value,
}: MoneySummaryCardProps) {
  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 transition hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10">
      <p className="text-sm uppercase tracking-wide text-neutral-400">
        {title}
      </p>

      <h2 className="mt-4 text-4xl font-bold text-green-400">
        {value}
      </h2>
    </div>
  );
}