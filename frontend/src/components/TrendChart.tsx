import { formatIDR, formatMonth, formatMonthShort } from '../lib/format';

interface TrendChartProps {
  data: { month: string; income: number; expense: number }[];
}

/** Batang berpasangan pemasukan vs pengeluaran per bulan, disertai tabel data yang bisa dibaca. */
export function TrendChart({ data }: TrendChartProps) {
  const max = Math.max(1, ...data.flatMap((d) => [d.income, d.expense]));
  const h = 140;

  return (
    <div>
      <div className="mb-4 flex gap-4 text-caption text-ink-2" aria-hidden>
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-income" />Pemasukan</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-expense" />Pengeluaran</span>
      </div>

      <div className="flex items-end justify-between gap-2" style={{ height: h + 24 }} aria-hidden>
        {data.map((d) => (
          <div key={d.month} className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <div className="flex w-full items-end justify-center gap-1" style={{ height: h }}>
              <span className="w-full max-w-3.5 rounded-t-md bg-income transition-[height] duration-300" style={{ height: `${Math.max((d.income / max) * h, d.income ? 3 : 0)}px` }} />
              <span className="w-full max-w-3.5 rounded-t-md bg-expense transition-[height] duration-300" style={{ height: `${Math.max((d.expense / max) * h, d.expense ? 3 : 0)}px` }} />
            </div>
            <span className="text-caption text-ink-2">{formatMonthShort(d.month)}</span>
          </div>
        ))}
      </div>

      <table className="mt-5 w-full text-left text-[13px] leading-5">
        <caption className="sr-only">Pemasukan dan pengeluaran per bulan</caption>
        <thead>
          <tr className="text-caption text-ink-2">
            <th scope="col" className="pb-2 font-medium">Bulan</th>
            <th scope="col" className="pb-2 pl-3 text-right font-medium">Pemasukan</th>
            <th scope="col" className="pb-2 pl-3 text-right font-medium">Pengeluaran</th>
          </tr>
        </thead>
        <tbody className="tabular">
          {[...data].reverse().map((d) => (
            <tr key={d.month} className="border-t border-line/70">
              <th scope="row" className="py-2.5 font-medium text-ink">{formatMonth(d.month)}</th>
              <td className="py-2.5 pl-3 text-right text-income-text">{formatIDR(d.income)}</td>
              <td className="py-2.5 pl-3 text-right text-expense-text">{formatIDR(d.expense)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
