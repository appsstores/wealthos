"use client";

interface Props {
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export default function TransactionMenu({
  onEdit,
  onDelete,
  onClose,
}: Props) {
  return (
    <>
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
      />

      <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-xl border border-neutral-700 bg-neutral-900 shadow-xl">

        <button
          onClick={onEdit}
          className="block w-full px-4 py-3 text-left transition hover:bg-neutral-800"
        >
          ✏ Edit Transaction
        </button>

        <button
          onClick={onDelete}
          className="block w-full px-4 py-3 text-left text-red-400 transition hover:bg-neutral-800"
        >
          🗑 Delete Transaction
        </button>

      </div>
    </>
  );
}