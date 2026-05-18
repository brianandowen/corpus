"use client";

import { useState, useMemo } from "react";
import type {
  User,
  RunningRecord,
  StairmasterRecord,
  StrengthRecord,
  WeightRecord,
} from "@/types";
import { formatDateDisplay } from "@/lib/utils";

type TabKey = "weight" | "running" | "stairmaster" | "strength";

const TABS: { key: TabKey; label: string }[] = [
  { key: "weight", label: "體重" },
  { key: "running", label: "跑步" },
  { key: "stairmaster", label: "爬山機" },
  { key: "strength", label: "重訓" },
];

interface Props {
  users: User[];
  weight: WeightRecord[];
  running: RunningRecord[];
  stair: StairmasterRecord[];
  strength: StrengthRecord[];
  currentUserId: number;
}

export function RecordsBrowser({
  users,
  weight,
  running,
  stair,
  strength,
  currentUserId,
}: Props) {
  const [tab, setTab] = useState<TabKey>("running");
  const [filterUserId, setFilterUserId] = useState<number | "all">("all");

  const userMap = useMemo(() => {
    const m: Record<number, string> = {};
    users.forEach((u) => (m[u.id] = u.display_name));
    return m;
  }, [users]);

  function applyFilter<T extends { user_id: number }>(arr: T[]): T[] {
    if (filterUserId === "all") return arr;
    return arr.filter((r) => r.user_id === filterUserId);
  }

  return (
    <div className="bg-paper border border-ink-100 p-6">
      <div className="flex items-baseline justify-between mb-4 flex-wrap gap-2">
        <h3 className="font-serif-display text-2xl text-ink-900">所有紀錄</h3>
        <span className="text-xs tracking-widest uppercase text-ink-400">
          Archive · five participants
        </span>
      </div>

      {/* Tabs + filter */}
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div className="flex gap-1 border-b border-ink-100">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3 py-1.5 text-sm transition-colors border-b-2 ${
                tab === t.key
                  ? "border-accent text-ink-900"
                  : "border-transparent text-ink-400 hover:text-ink-600"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs flex-wrap">
          <span className="tracking-widest uppercase text-ink-400">篩選</span>
          <button
            onClick={() => setFilterUserId("all")}
            className={`px-2 py-1 border transition-colors ${
              filterUserId === "all"
                ? "bg-ink-900 text-paper border-ink-900"
                : "border-ink-200 text-ink-600 hover:border-accent hover:text-accent"
            }`}
          >
            全部
          </button>
          <button
            onClick={() => setFilterUserId(currentUserId)}
            className={`px-2 py-1 border transition-colors ${
              filterUserId === currentUserId
                ? "bg-accent text-paper border-accent"
                : "border-ink-200 text-ink-600 hover:border-accent hover:text-accent"
            }`}
          >
            只看我
          </button>
          <select
            value={
              filterUserId === "all" || filterUserId === currentUserId
                ? ""
                : String(filterUserId)
            }
            onChange={(e) =>
              setFilterUserId(e.target.value ? Number(e.target.value) : "all")
            }
            className="px-2 py-1 border border-ink-200 bg-paper"
          >
            <option value="">其他成員…</option>
            {users
              .filter((u) => u.id !== currentUserId)
              .map((u) => (
                <option key={u.id} value={u.id}>
                  {u.display_name}
                </option>
              ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        {tab === "weight" && <WeightTable rows={applyFilter(weight)} userMap={userMap} />}
        {tab === "running" && <RunningTable rows={applyFilter(running)} userMap={userMap} />}
        {tab === "stairmaster" && <StairTable rows={applyFilter(stair)} userMap={userMap} />}
        {tab === "strength" && <StrengthTable rows={applyFilter(strength)} userMap={userMap} />}
      </div>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="text-left text-xs tracking-widest uppercase text-ink-400 py-2 px-3 border-b border-ink-100 font-medium">
      {children}
    </th>
  );
}

function Td({ children }: { children: React.ReactNode }) {
  return <td className="py-2 px-3 border-b border-ink-100 text-sm text-ink-800">{children}</td>;
}

function EmptyRow({ cols }: { cols: number }) {
  return (
    <tr>
      <td colSpan={cols} className="py-8 text-center text-ink-400 italic font-serif-display">
        無紀錄。
      </td>
    </tr>
  );
}

function WeightTable({
  rows,
  userMap,
}: {
  rows: WeightRecord[];
  userMap: Record<number, string>;
}) {
  const sorted = [...rows].sort((a, b) => (a.record_date < b.record_date ? 1 : -1));
  return (
    <table className="w-full">
      <thead>
        <tr>
          <Th>日期</Th>
          <Th>使用者</Th>
          <Th>體重 (kg)</Th>
        </tr>
      </thead>
      <tbody>
        {sorted.length === 0 && <EmptyRow cols={3} />}
        {sorted.map((r) => (
          <tr key={r.id}>
            <Td>{formatDateDisplay(r.record_date)}</Td>
            <Td>{userMap[r.user_id] ?? r.user_id}</Td>
            <Td>{Number(r.weight_kg).toFixed(1)}</Td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RunningTable({
  rows,
  userMap,
}: {
  rows: RunningRecord[];
  userMap: Record<number, string>;
}) {
  return (
    <table className="w-full">
      <thead>
        <tr>
          <Th>日期</Th>
          <Th>使用者</Th>
          <Th>時長 (min)</Th>
          <Th>距離 (km)</Th>
          <Th>備註</Th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && <EmptyRow cols={5} />}
        {rows.map((r) => (
          <tr key={r.id}>
            <Td>{formatDateDisplay(r.record_date)}</Td>
            <Td>{userMap[r.user_id] ?? r.user_id}</Td>
            <Td>{r.duration_minutes}</Td>
            <Td>{r.distance_km != null ? Number(r.distance_km).toFixed(1) : "—"}</Td>
            <Td>{r.note ?? "—"}</Td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function StairTable({
  rows,
  userMap,
}: {
  rows: StairmasterRecord[];
  userMap: Record<number, string>;
}) {
  return (
    <table className="w-full">
      <thead>
        <tr>
          <Th>日期</Th>
          <Th>使用者</Th>
          <Th>時長 (min)</Th>
          <Th>Level</Th>
          <Th>備註</Th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && <EmptyRow cols={5} />}
        {rows.map((r) => (
          <tr key={r.id}>
            <Td>{formatDateDisplay(r.record_date)}</Td>
            <Td>{userMap[r.user_id] ?? r.user_id}</Td>
            <Td>{r.duration_minutes}</Td>
            <Td>{r.level ?? "—"}</Td>
            <Td>{r.note ?? "—"}</Td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function StrengthTable({
  rows,
  userMap,
}: {
  rows: StrengthRecord[];
  userMap: Record<number, string>;
}) {
  return (
    <table className="w-full">
      <thead>
        <tr>
          <Th>日期</Th>
          <Th>使用者</Th>
          <Th>部位</Th>
          <Th>動作</Th>
          <Th>組數</Th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && <EmptyRow cols={5} />}
        {rows.map((r) => (
          <tr key={r.id}>
            <Td>{formatDateDisplay(r.record_date)}</Td>
            <Td>{userMap[r.user_id] ?? r.user_id}</Td>
            <Td>
              <span
                className={`text-xs px-2 py-0.5 ${
                  r.body_part === "upper"
                    ? "bg-ink-100 text-ink-800"
                    : "bg-accent/10 text-accent"
                }`}
              >
                {r.body_part === "upper" ? "上肢" : "下肢"}
              </span>
            </Td>
            <Td>
              <span className="text-xs">{r.exercises}</span>
            </Td>
            <Td>{r.total_sets ?? "—"}</Td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
