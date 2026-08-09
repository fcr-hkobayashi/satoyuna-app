"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function MonthPicker({ month }: { month: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function goTo(newMonth: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("month", newMonth);
    router.push(`${pathname}?${params.toString()}`);
  }

  function shift(delta: number) {
    const [year, mon] = month.split("-").map(Number);
    const d = new Date(Date.UTC(year, mon - 1 + delta, 1));
    goTo(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => shift(-1)}
        aria-label="前月"
        className="rounded-md border px-2.5 py-1.5 text-sm hover:bg-gray-100"
      >
        ‹
      </button>
      <input
        type="month"
        value={month}
        onChange={(e) => e.target.value && goTo(e.target.value)}
        className="rounded-md border px-3 py-1.5 text-sm"
      />
      <button
        type="button"
        onClick={() => shift(1)}
        aria-label="翌月"
        className="rounded-md border px-2.5 py-1.5 text-sm hover:bg-gray-100"
      >
        ›
      </button>
    </div>
  );
}
