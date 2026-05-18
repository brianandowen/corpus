"use client";

import { useState, useMemo } from "react";
import type {
  RunningRecord,
  StairmasterRecord,
  StrengthRecord,
  WeightRecord,
} from "@/types";

interface Props {
  weight: WeightRecord[];
  running: RunningRecord[];
  stair: StairmasterRecord[];
  strength: StrengthRecord[];
  currentUserId: number;
  totalUsers: number;
}

type Scope = "me" | "all";

export function StatsCards({
  weight,
  running,
  stair,
  strength,
  currentUserId,
  totalUsers,
}: Props) {
  const [scope, setScope] = useState<Scope>("all");

  const filtered = useMemo(() => {
    if (scope === "all") {
      return { weight, running, stair, strength };
    }
    return {
      weight: weight.filter((r) => r.user_id === currentUserId),
      running: running.filter((r) => r.user_id === currentUserId),
      stair: stair.filter((r) => r.user_id === currentUserId),
      strength: strength.filter((r) => r.user_id === currentUserId),
    };
  }, [scope, weight, running, stair, strength, currentUserId]);

  const totalRunMin = filtered.running.reduce((s, r) => s + r.duration_minutes, 0);
  const totalStairMin = filtered.stair.reduce((s, r) => s + r.duration_minutes, 0);
  const totalStrengthSessions = filtered.strength.length;
  const totalRecords =
    filtered.weight.length +
    filtered.running.length +
    filtered.stair.length +
    filtered.strength.length;

  const divisor = scope === "all" ? totalUsers : 1;
  const avgLabel = scope === "all" ? `人均` : `我的`;

  const items = [
    {
      label: `${avgLabel}總紀錄`,
      value: Math.round(totalRecords / divisor),
      unit: "筆",
      sub: "All entries",
    },
    {
      label: `${avgLabel}跑步累計`,
      value: Math.round(totalRunMin / divisor),
      unit: "min",
      sub: "Running",
    },
    {
      label: `${avgLabel}爬山機累計`,
      value: Math.round(totalStairMin / divisor),
      unit: "min",
      sub: "Stairmaster",
    },
    {
      label: `${avgLabel}重訓次數`,
      value: Math.round(totalStrengthSessions / divisor),
      unit: "次",
      sub: "Strength sessions",
    },
  ];

  return (
    <div>
      {/* Scope toggle */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs tracking-widest uppercase text-ink-400">
          檢視範圍
        </span>
        <button
          onClick={() => setScope("all")}
          className={`text-xs px-3 py-1 border transition-colors ${
            scope === "all"
              ? "bg-ink-900 text-paper border-ink-900"
              : "border-ink-200 text-ink-600 hover:border-accent hover:text-accent"
          }`}
        >
          全體 (人均)
        </button>
        <button
          onClick={() => setScope("me")}
          className={`text-xs px-3 py-1 border transition-colors ${
            scope === "me"
              ? "bg-accent text-paper border-accent"
              : "border-ink-200 text-ink-600 hover:border-accent hover:text-accent"
          }`}
        >
          只看我
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((it) => (
          <div key={it.label} className="bg-paper border border-ink-100 p-5">
            <div className="text-xs tracking-widest uppercase text-ink-400 mb-1">
              {it.sub}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-serif-display text-3xl md:text-4xl text-ink-900">
                {it.value}
              </span>
              <span className="text-xs text-ink-600">{it.unit}</span>
            </div>
            <div className="text-sm text-ink-600 mt-1">{it.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
