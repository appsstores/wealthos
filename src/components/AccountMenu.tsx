"use client";

interface Props {
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export default function AccountMenu({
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

      <div className="absolute right-0 top-12 z-50 w-52 overflow-hidden rounded-xl border border-neutral-700 bg-neutral-900 shadow-xl">

        <button
          onClick={onEdit}
          className="block w-full px-4 py-3 text-left hover:bg-neutral-800"
        >
          ✏ Edit Account
        </button>

        <button
          onClick={onDelete}
          className="block w-full px-4 py-3 text-left text-red-400 hover:bg-neutral-800"
        >
          🗑 Delete Account
        </button>

      </div>
    </>
  );
}