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
    <div className="min-w-0 rounded-2xl border border-neutral-800 bg-neutral-900 p-5 transition hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10 sm:p-6">
      <p className="truncate text-sm uppercase tracking-wide text-neutral-400">
        {title}
      </p>
      <h2 className={`mt-3 break-words text-2xl font-bold sm:text-3xl ${valueColor}`}>
        {value}
      </h2>
    </div>
  );
}
