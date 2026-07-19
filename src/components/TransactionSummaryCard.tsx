type TransactionSummaryCardProps = {
  title: string;
  value: string;
  color?: "green" | "red" | "blue" | "white";
};

export default function TransactionSummaryCard({
  title,
  value,
  color = "white",
}: TransactionSummaryCardProps) {
  const valueColor =
    color === "green"
      ? "text-green-400"
      : color === "red"
      ? "text-red-400"
      : color === "blue"
      ? "text-sky-400"
      : "text-white";

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-6 transition hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10">
      <p className="text-sm uppercase tracking-wide text-neutral-400">
        {title}
      </p>

      <h2 className={`mt-4 text-4xl font-bold ${valueColor}`}>
        {value}
      </h2>
    </div>
  );
}