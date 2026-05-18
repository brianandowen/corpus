import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sql } from "@/lib/db";
import { TopNav } from "@/components/TopNav";
import { StatsCards } from "@/components/StatsCards";
import { WeightChart } from "@/components/WeightChart";
import { AddRecordForm } from "@/components/AddRecordForm";
import { RecordsBrowser } from "@/components/RecordsBrowser";
import type {
  User,
  WeightRecord,
  RunningRecord,
  StairmasterRecord,
  StrengthRecord,
} from "@/types";

export const dynamic = "force-dynamic";

async function getData() {
  const users = (await sql`
    SELECT id, username, display_name, baseline_weight
    FROM users ORDER BY id ASC
  `) as unknown as User[];

  const weight = (await sql`
    SELECT id, user_id, record_date, weight_kg
    FROM weight_records ORDER BY record_date ASC
  `) as unknown as WeightRecord[];

  const running = (await sql`
    SELECT id, user_id, record_date, duration_minutes, distance_km, note
    FROM running_records ORDER BY record_date DESC
  `) as unknown as RunningRecord[];

  const stair = (await sql`
    SELECT id, user_id, record_date, duration_minutes, level, note
    FROM stairmaster_records ORDER BY record_date DESC
  `) as unknown as StairmasterRecord[];

  const strength = (await sql`
    SELECT id, user_id, record_date, body_part, exercises, total_sets, note
    FROM strength_records ORDER BY record_date DESC
  `) as unknown as StrengthRecord[];

  // Normalize date strings (Postgres DATE comes back as Date in some envs)
  function nd(rs: any[]): any[] {
    return rs.map((r) => ({
      ...r,
      record_date:
        typeof r.record_date === "string"
          ? r.record_date.split("T")[0]
          : new Date(r.record_date).toISOString().split("T")[0],
    }));
  }

  return {
    users,
    weight: nd(weight) as WeightRecord[],
    running: nd(running) as RunningRecord[],
    stair: nd(stair) as StairmasterRecord[],
    strength: nd(strength) as StrengthRecord[],
  };
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const currentUserId = Number((session?.user as any)?.id);

  const { users, weight, running, stair, strength } = await getData();

  return (
    <>
      <TopNav />
      <main className="max-w-7xl mx-auto px-6 md:px-10 py-8 space-y-8">
        {/* Header strip */}
        <div className="flex items-end justify-between flex-wrap gap-4 pb-4 border-b border-ink-100">
          <div>
            <div className="text-xs tracking-[0.3em] uppercase text-ink-400 mb-1">
              Three-Week Inquiry
            </div>
            <h1 className="font-serif-display text-4xl md:text-5xl text-ink-900">
              紀錄你的<span className="italic text-accent">身體</span>。
            </h1>
            <p className="text-sm text-ink-600 mt-2 max-w-xl">
              所有資料將作為人生哲學報告的論證基礎。
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs tracking-widest uppercase text-ink-400">參與者</div>
            <div className="font-serif-display text-2xl text-ink-900">
              {users.map((u) => u.display_name).join(" · ")}
            </div>
          </div>
        </div>

        <StatsCards
          weight={weight}
          running={running}
          stair={stair}
          strength={strength}
          currentUserId={currentUserId}
          totalUsers={users.length}
        />

        <WeightChart users={users} records={weight} currentUserId={currentUserId} />

        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            <AddRecordForm />
          </div>
          <div className="lg:col-span-3">
            <RecordsBrowser
              users={users}
              weight={weight}
              running={running}
              stair={stair}
              strength={strength}
              currentUserId={currentUserId}
            />
          </div>
        </div>

        <footer className="pt-8 mt-8 border-t border-ink-100 text-xs text-ink-400 flex justify-between">
          <span>輔仁大學 · 人生哲學報告 2026</span>
          <span className="italic font-serif-display">Corpus est instrumentum.</span>
        </footer>
      </main>
    </>
  );
}
