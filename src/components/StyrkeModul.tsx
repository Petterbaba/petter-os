"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WeeklyVolume, Workout } from "@/lib/types";
import { formatDato } from "@/lib/format";
import { formatVarighet } from "@/lib/matlaging";
import { besteSett, formatSett } from "@/lib/trening";
import { DashboardCard } from "./DashboardCard";
import { ChartTooltip } from "./ChartTooltip";

type StyrkeModulProps = {
  sisteOkt: Workout | null;
  volumtrend: WeeklyVolume[];
};

export function StyrkeModul({ sisteOkt, volumtrend }: StyrkeModulProps) {
  if (sisteOkt === null) {
    return (
      <DashboardCard tittel="Styrke">
        <p className="text-sm text-ink-3">Ingen økter ennå.</p>
      </DashboardCard>
    );
  }

  // Øktas beste sett per øvelse, i rekkefølgen øvelsene ble gjort.
  const toppsett = sisteOkt.exercises.flatMap((ovelse) => {
    const sett = besteSett(ovelse);
    return sett === null ? [] : [{ ovelse, sett }];
  });

  return (
    <DashboardCard
      tittel="Styrke"
      hovedtall={sisteOkt.title ?? "Økt"}
      undertekst={
        `Siste økt · ${formatDato(sisteOkt.performedOn)}` +
        (sisteOkt.durationMin === null
          ? ""
          : ` · ${formatVarighet(sisteOkt.durationMin)}`)
      }
    >
      <ul className="mb-5 space-y-1.5">
        {toppsett.map(({ ovelse, sett }) => (
          <li
            key={ovelse.id}
            className="flex items-baseline justify-between gap-3 text-sm"
          >
            <span className="text-ink-2">{ovelse.exercise.name}</span>
            <span className="tabular-nums text-ink">
              {formatSett(sett, ovelse.exercise.measure)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mb-2 text-xs text-ink-3">Volum per uke, siste 8 uker</p>
      <ResponsiveContainer width="100%" height={150}>
        <BarChart data={volumtrend} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--color-grid)" />
          <XAxis
            dataKey="week"
            tickLine={false}
            axisLine={{ stroke: "var(--color-axis)" }}
            tick={{ fill: "var(--color-ink-3)", fontSize: 11 }}
            tickFormatter={(uke: string) => uke.replace("Uke ", "")}
          />
          <YAxis
            width={30}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--color-ink-3)", fontSize: 11 }}
            tickFormatter={(v: number) => (v === 0 ? "0" : `${v / 1000}k`)}
          />
          {/* heat-0 ligger ett hakk fra kortflaten i begge temaer –
              subtil hover-flate uten temaspesifikk literal */}
          <Tooltip
            cursor={{ fill: "var(--color-heat-0)" }}
            content={
              <ChartTooltip
                formatValue={(v) => `${v.toLocaleString("nb-NO")} kg`}
              />
            }
          />
          <Bar
            dataKey="volumeKg"
            fill="var(--color-accent)"
            radius={[4, 4, 0, 0]}
            maxBarSize={18}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </DashboardCard>
  );
}
