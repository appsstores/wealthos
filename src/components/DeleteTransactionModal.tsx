"use client";

interface DeleteTransactionModalProps {
  open: boolean;
  transactionName: string;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteTransactionModal({
  open,
  transactionName,
  onClose,
  onConfirm,
}: DeleteTransactionModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4">

      <div className="w-full max-w-[430px] rounded-t-3xl border border-neutral-700 bg-neutral-900 p-6 sm:rounded-2xl sm:p-8">

        <h2 className="text-3xl font-bold text-red-400">
          Delete Transaction
        </h2>

        <p className="mt-4 text-neutral-400">
          Are you sure you want to delete
        </p>

        <p className="mt-2 text-xl font-semibold text-white">
          {transactionName}
        </p>

        <p className="mt-4 text-sm text-red-400">
          This action cannot be undone.
        </p>

        <div className="mt-8 flex justify-end gap-4">

          <button
            onClick={onClose}
            className="rounded-xl bg-neutral-700 px-5 py-3 hover:bg-neutral-600"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            className="rounded-xl bg-red-600 px-5 py-3 hover:bg-red-500"
          >
            Delete
          </button>

        </div>

      </div>

    </div>
  );
}