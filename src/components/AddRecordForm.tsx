"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { todayStr } from "@/lib/utils";

type TabKey = "weight" | "running" | "stairmaster" | "strength";

const TABS: { key: TabKey; label: string; en: string }[] = [
  { key: "weight", label: "體重", en: "Weight" },
  { key: "running", label: "跑步", en: "Running" },
  { key: "stairmaster", label: "爬山機", en: "Stair" },
  { key: "strength", label: "重訓", en: "Strength" },
];

export function AddRecordForm() {
  const [tab, setTab] = useState<TabKey>("weight");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(
    null
  );
  const router = useRouter();

  async function submit(endpoint: string, payload: any) {
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "新增失敗");
      }
      setMessage({ kind: "ok", text: "已新增。" });
      router.refresh();
    } catch (e: any) {
      setMessage({ kind: "err", text: e.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-paper border border-ink-100 p-6">
      <div className="flex items-baseline justify-between mb-4">
        <h3 className="font-serif-display text-2xl text-ink-900">新增紀錄</h3>
        <span className="text-xs tracking-widest uppercase text-ink-400">Entry</span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-ink-100">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => {
              setTab(t.key);
              setMessage(null);
            }}
            className={`px-4 py-2 text-sm transition-colors border-b-2 ${
              tab === t.key
                ? "border-accent text-ink-900"
                : "border-transparent text-ink-400 hover:text-ink-600"
            }`}
          >
            {t.label}
            <span className="ml-1 text-[10px] tracking-widest uppercase text-ink-400">
              {t.en}
            </span>
          </button>
        ))}
      </div>

      {tab === "weight" && <WeightForm onSubmit={(p) => submit("weight", p)} disabled={submitting} />}
      {tab === "running" && <RunningForm onSubmit={(p) => submit("running", p)} disabled={submitting} />}
      {tab === "stairmaster" && (
        <StairForm onSubmit={(p) => submit("stairmaster", p)} disabled={submitting} />
      )}
      {tab === "strength" && <StrengthForm onSubmit={(p) => submit("strength", p)} disabled={submitting} />}

      {message && (
        <p
          className={`mt-4 text-sm font-serif-display italic ${
            message.kind === "ok" ? "text-ink-600" : "text-red-700"
          }`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}

function FieldRow({ children }: { children: React.ReactNode }) {
  return <div className="grid sm:grid-cols-2 gap-3">{children}</div>;
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-xs tracking-widest uppercase text-ink-600 mb-1">
      {children}
    </label>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full px-3 py-2 border border-ink-200 bg-paper text-sm focus:border-accent transition-colors"
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className="w-full px-3 py-2 border border-ink-200 bg-paper text-sm focus:border-accent transition-colors"
    />
  );
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className="w-full px-3 py-2 border border-ink-200 bg-paper text-sm focus:border-accent transition-colors min-h-[60px]"
    />
  );
}

function SubmitBtn({ disabled }: { disabled: boolean }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="px-6 py-2 bg-ink-900 text-paper text-xs tracking-widest uppercase hover:bg-accent transition-colors disabled:opacity-50"
    >
      {disabled ? "儲存中…" : "儲存"}
    </button>
  );
}

// ---- forms ----

function WeightForm({ onSubmit, disabled }: { onSubmit: (p: any) => void; disabled: boolean }) {
  const [date, setDate] = useState(todayStr());
  const [weight, setWeight] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ record_date: date, weight_kg: Number(weight) });
      }}
      className="space-y-4"
    >
      <FieldRow>
        <div>
          <Label>日期</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div>
          <Label>體重 (kg)</Label>
          <Input
            type="number"
            step="0.1"
            placeholder="如 72.5"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            required
          />
        </div>
      </FieldRow>
      <p className="text-xs text-ink-400 italic">
        ※ 同一日的體重若已存在，將會覆寫舊紀錄。
      </p>
      <SubmitBtn disabled={disabled} />
    </form>
  );
}

function RunningForm({ onSubmit, disabled }: { onSubmit: (p: any) => void; disabled: boolean }) {
  const [date, setDate] = useState(todayStr());
  const [dur, setDur] = useState("");
  const [dist, setDist] = useState("");
  const [note, setNote] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          record_date: date,
          duration_minutes: Number(dur),
          distance_km: dist ? Number(dist) : null,
          note: note || null,
        });
      }}
      className="space-y-4"
    >
      <FieldRow>
        <div>
          <Label>日期</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div>
          <Label>時長（分鐘）</Label>
          <Input
            type="number"
            placeholder="如 30"
            value={dur}
            onChange={(e) => setDur(e.target.value)}
            required
          />
        </div>
      </FieldRow>
      <FieldRow>
        <div>
          <Label>距離 (km)（可選）</Label>
          <Input
            type="number"
            step="0.1"
            placeholder="如 5.2"
            value={dist}
            onChange={(e) => setDist(e.target.value)}
          />
        </div>
        <div>
          <Label>備註</Label>
          <Input
            type="text"
            placeholder="心情、配速、地點…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </FieldRow>
      <SubmitBtn disabled={disabled} />
    </form>
  );
}

function StairForm({ onSubmit, disabled }: { onSubmit: (p: any) => void; disabled: boolean }) {
  const [date, setDate] = useState(todayStr());
  const [dur, setDur] = useState("");
  const [level, setLevel] = useState("");
  const [note, setNote] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          record_date: date,
          duration_minutes: Number(dur),
          level: level ? Number(level) : null,
          note: note || null,
        });
      }}
      className="space-y-4"
    >
      <FieldRow>
        <div>
          <Label>日期</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div>
          <Label>時長（分鐘）</Label>
          <Input
            type="number"
            placeholder="如 25"
            value={dur}
            onChange={(e) => setDur(e.target.value)}
            required
          />
        </div>
      </FieldRow>
      <FieldRow>
        <div>
          <Label>強度／Level</Label>
          <Input
            type="number"
            placeholder="如 10"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          />
        </div>
        <div>
          <Label>備註</Label>
          <Input
            type="text"
            placeholder="…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </FieldRow>
      <SubmitBtn disabled={disabled} />
    </form>
  );
}

function StrengthForm({
  onSubmit,
  disabled,
}: {
  onSubmit: (p: any) => void;
  disabled: boolean;
}) {
  const [date, setDate] = useState(todayStr());
  const [bodyPart, setBodyPart] = useState<"upper" | "lower">("upper");
  const [exercises, setExercises] = useState("");
  const [sets, setSets] = useState("");
  const [note, setNote] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          record_date: date,
          body_part: bodyPart,
          exercises,
          total_sets: sets ? Number(sets) : null,
          note: note || null,
        });
      }}
      className="space-y-4"
    >
      <FieldRow>
        <div>
          <Label>日期</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div>
          <Label>部位</Label>
          <Select value={bodyPart} onChange={(e) => setBodyPart(e.target.value as any)}>
            <option value="upper">上肢 Upper</option>
            <option value="lower">下肢 Lower</option>
          </Select>
        </div>
      </FieldRow>
      <div>
        <Label>動作（自由描述）</Label>
        <Textarea
          placeholder="例：Bench Press 4x8, Pull-up 3x10, Shoulder Press 3x12…"
          value={exercises}
          onChange={(e) => setExercises(e.target.value)}
          required
        />
      </div>
      <FieldRow>
        <div>
          <Label>總組數</Label>
          <Input
            type="number"
            placeholder="如 15"
            value={sets}
            onChange={(e) => setSets(e.target.value)}
          />
        </div>
        <div>
          <Label>備註</Label>
          <Input
            type="text"
            placeholder="…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </FieldRow>
      <SubmitBtn disabled={disabled} />
    </form>
  );
}
