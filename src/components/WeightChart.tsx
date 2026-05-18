"use client";

import { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
} from "recharts";
import type { User, WeightRecord } from "@/types";
import { formatDateDisplay } from "@/lib/utils";

const COLORS = ["#c9622a", "#26241c", "#4a4636", "#8a8470", "#a04020"];

type FilterMode = "all" | "me" | number; // 'all' | 'me' | specific user_id

interface Props {
  users: User[];
  records: WeightRecord[];
  currentUserId: number;
}

export function WeightChart({ users, records, currentUserId }: Props) {
  const [filter, setFilter] = useState<FilterMode>("all");

  // Determine which users to show based on filter
  const visibleUsers = useMemo(() => {
    if (filter === "all") return users;
    if (filter === "me") return users.filter((u) => u.id === currentUserId);
    return users.filter((u) => u.id === filter);
  }, [users, filter, currentUserId]);

  // Pivot: dates as rows, each visible user as a column
  const data = useMemo(() => {
    const dates = Array.from(new Set(records.map((r) => r.record_date))).sort();
    return dates.map((date) => {
      const row: Record<string, any> = { date: formatDateDisplay(date) };
      for (const u of visibleUsers) {
        const rec = records.find(
          (r) => r.record_date === date && r.user_id === u.id
        );
        if (rec) row[u.display_name] = Number(rec.weight_kg);
      }
      return row;
    });
  }, [records, visibleUsers]);

  // Calculate Y-axis domain for better visualization
  const yDomain = useMemo<[number | "auto", number | "auto"]>(() => {
    const values = data.flatMap((row) =>
      visibleUsers.map((u) => row[u.display_name]).filter((v) => v != null)
    );
    if (values.length === 0) return ["auto", "auto"];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const pad = Math.max((max - min) * 0.15, 0.5);
    return [Math.floor(min - pad), Math.ceil(max + pad)];
  }, [data, visibleUsers]);

  // Color mapping by original user index (so each user keeps the same color)
  const colorFor = (displayName: string) => {
    const idx = users.findIndex((u) => u.display_name === displayName);
    return COLORS[idx % COLORS.length];
  };

  // Stats for current filter
  const stats = useMemo(() => {
    if (visibleUsers.length === 0) return null;

    // For single-user views: show start/end/delta
    if (visibleUsers.length === 1) {
      const u = visibleUsers[0];
      const series = data
        .map((row) => row[u.display_name])
        .filter((v) => v != null);
      if (series.length < 2) return null;
      const start = series[0];
      const end = series[series.length - 1];
      const delta = end - start;
      return { mode: "single" as const, start, end, delta };
    }

    // Multi-user: avg delta
    const deltas = visibleUsers
      .map((u) => {
        const series = data
          .map((row) => row[u.display_name])
          .filter((v) => v != null);
        if (series.length < 2) return null;
        return series[series.length - 1] - series[0];
      })
      .filter((v): v is number => v != null);
    if (deltas.length === 0) return null;
    const avgDelta = deltas.reduce((a, b) => a + b, 0) / deltas.length;
    return { mode: "multi" as const, avgDelta, count: visibleUsers.length };
  }, [data, visibleUsers]);

  return (
    <div className="bg-paper border border-ink-100 p-6">
      <div className="flex items-baseline justify-between mb-4 flex-wrap gap-3">
        <div>
          <h3 className="font-serif-display text-2xl text-ink-900">體重軌跡</h3>
          <span className="text-xs tracking-widest uppercase text-ink-400">
            Weight · 21 days
          </span>
        </div>

        {/* Filter controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs tracking-widest uppercase text-ink-400 mr-1">
            檢視
          </span>
          <button
            onClick={() => setFilter("all")}
            className={`text-xs px-3 py-1.5 border transition-colors ${
              filter === "all"
                ? "bg-ink-900 text-paper border-ink-900"
                : "border-ink-200 text-ink-600 hover:border-accent hover:text-accent"
            }`}
          >
            全部
          </button>
          <button
            onClick={() => setFilter("me")}
            className={`text-xs px-3 py-1.5 border transition-colors ${
              filter === "me"
                ? "bg-accent text-paper border-accent"
                : "border-ink-200 text-ink-600 hover:border-accent hover:text-accent"
            }`}
          >
            只看我
          </button>
          <select
            value={typeof filter === "number" ? String(filter) : ""}
            onChange={(e) =>
              setFilter(e.target.value ? Number(e.target.value) : "all")
            }
            className="text-xs px-2 py-1.5 border border-ink-200 bg-paper"
          >
            <option value="">個別使用者…</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                只看 {u.display_name}
                {u.id === currentUserId ? "（我）" : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary stat row */}
      {stats && (
        <div className="mb-3 text-xs text-ink-600 flex items-center gap-5 flex-wrap">
          {stats.mode === "single" ? (
            <>
              <span>
                起始：
                <span className="font-medium text-ink-900">
                  {stats.start.toFixed(1)} kg
                </span>
              </span>
              <span>
                最新：
                <span className="font-medium text-ink-900">
                  {stats.end.toFixed(1)} kg
                </span>
              </span>
              <span
                className={
                  stats.delta < 0 ? "text-accent font-medium" : "text-ink-600"
                }
              >
                變化：{stats.delta > 0 ? "+" : ""}
                {stats.delta.toFixed(1)} kg
              </span>
            </>
          ) : (
            <span>
              {stats.count} 位參與者，平均變化{" "}
              <span
                className={
                  stats.avgDelta < 0 ? "text-accent font-medium" : "text-ink-600"
                }
              >
                {stats.avgDelta > 0 ? "+" : ""}
                {stats.avgDelta.toFixed(2)} kg
              </span>
            </span>
          )}
        </div>
      )}

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="2 4" stroke="#e8e4d9" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "#8a8470" }}
              stroke="#c9c3b0"
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#8a8470" }}
              stroke="#c9c3b0"
              domain={yDomain}
              tickFormatter={(v) => `${v}`}
            />
            <Tooltip
              contentStyle={{
                background: "#faf8f3",
                border: "1px solid #c9c3b0",
                borderRadius: 0,
                fontSize: 12,
              }}
              formatter={(value: any) => [`${Number(value).toFixed(1)} kg`, ""]}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {visibleUsers.map((u) => (
              <Line
                key={u.id}
                type="monotone"
                dataKey={u.display_name}
                stroke={colorFor(u.display_name)}
                strokeWidth={visibleUsers.length === 1 ? 2.5 : 1.5}
                dot={{ r: visibleUsers.length === 1 ? 3 : 2 }}
                activeDot={{ r: 5 }}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
