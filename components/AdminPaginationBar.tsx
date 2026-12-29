"use client";

interface AdminPaginationBarProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
  label?: string;
}

export default function AdminPaginationBar({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  label = "items",
}: AdminPaginationBarProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  return (
    <div className="pt-4 mt-2 border-t border-[#f1f5f9] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
      <p className="text-[#64748b] tabular-nums">
        Showing <strong className="text-[#0f172a]">{start}–{end}</strong> of{" "}
        <strong className="text-[#0f172a]">{totalItems}</strong> {label}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="px-3 py-1.5 rounded-lg border border-[#cbd5e1] bg-white font-bold text-[#0f172a] disabled:opacity-40 hover:border-[#4f46e5] cursor-pointer disabled:cursor-not-allowed"
        >
          ← Prev
        </button>
        <span className="px-2.5 py-1 rounded-lg bg-[#eef2ff] text-[#4338ca] font-bold tabular-nums">
          Page {safePage} / {totalPages}
        </span>
        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className="px-3 py-1.5 rounded-lg border border-[#cbd5e1] bg-white font-bold text-[#0f172a] disabled:opacity-40 hover:border-[#4f46e5] cursor-pointer disabled:cursor-not-allowed"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
