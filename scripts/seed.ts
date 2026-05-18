import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import * as dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });
dotenv.config({ path: path.resolve(__dirname, "../.env") });

// 6 users with fixed baseline weights
const USERS = [
  { username: "chen", display_name: "陳庭毅", baseline: 77.5, direction: "down" as const },
  { username: "cheng", display_name: "鄭得諼", baseline: 62.2, direction: "down" as const },
  { username: "pan", display_name: "潘柏鈞", baseline: 63.0, direction: "down" as const },
  { username: "wu", display_name: "吳宇燊", baseline: 69.0, direction: "up" as const }, // 從 69 往上增重到 72
  { username: "lin", display_name: "林家均", baseline: 62.0, direction: "down" as const },
  { username: "shih", display_name: "施又維", baseline: 79.2, direction: "down" as const },
];

const DEFAULT_PASSWORD = "fitness2026";

// Seeded random for reproducibility
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Generate dates for the past 21 days (ending today)
function getDates(days: number): string[] {
  const dates: string[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split("T")[0]);
  }
  return dates;
}

const UPPER_EXERCISES = [
  "Bench Press 4x8, Pull-up 3x10, Shoulder Press 3x12, Bicep Curl 3x12",
  "Incline DB Press 4x10, Lat Pulldown 4x10, Lateral Raise 3x15, Tricep Dip 3x12",
  "Push-up 4x15, Barbell Row 4x8, Arnold Press 3x10, Hammer Curl 3x12",
];

const LOWER_EXERCISES = [
  "Squat 4x8, Romanian Deadlift 3x10, Lunge 3x12 each leg, Calf Raise 4x15",
  "Front Squat 4x6, Hip Thrust 3x12, Leg Press 3x12, Standing Calf 4x20",
  "Deadlift 4x5, Bulgarian Split Squat 3x10, Leg Curl 3x12, Seated Calf 4x15",
];

async function seed() {
  const sql = neon(process.env.DATABASE_URL!);
  const dates = getDates(21);

  console.log(`Seeding ${USERS.length} users across ${dates.length} days...`);

  // Insert users
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
  const userIds: Record<string, number> = {};

  for (const u of USERS) {
    const result = await sql`
      INSERT INTO users (username, display_name, password_hash, baseline_weight)
      VALUES (${u.username}, ${u.display_name}, ${passwordHash}, ${u.baseline})
      RETURNING id
    `;
    userIds[u.username] = result[0].id;
    console.log(`  Created user ${u.username} (id=${result[0].id})`);
  }

  // For each user, generate records
  for (let userIdx = 0; userIdx < USERS.length; userIdx++) {
    const user = USERS[userIdx];
    const userId = userIds[user.username];
    const rng = mulberry32(userIdx * 1000 + 42);

    console.log(`\nGenerating records for ${user.display_name}...`);

    // Weight: gradual ~1kg total change over 21 days + daily noise
    // Direction depends on user goal (cut vs bulk)
    let currentWeight = user.baseline;
    for (let i = 0; i < dates.length; i++) {
      let dailyChange: number;
      if (user.direction === "up") {
        // 增重: 21 天約增加 3 kg (69 → 72)
        dailyChange = 0.14; // 0.14 × 21 ≈ 2.94 kg
      } else {
        // 減脂: 21 天約減少 0.8 ~ 1.2 kg, each person slightly different
        const personalDecline = 0.04 + (userIdx % 3) * 0.008; // 0.04, 0.048, 0.056
        dailyChange = -personalDecline;
      }
      const dailyNoise = (rng() - 0.5) * 0.5; // ±0.25 kg daily fluctuation
      const trend = dailyChange * i;
      currentWeight = user.baseline + trend + dailyNoise;
      const weight = Math.round(currentWeight * 10) / 10;

      await sql`
        INSERT INTO weight_records (user_id, record_date, weight_kg)
        VALUES (${userId}, ${dates[i]}, ${weight})
      `;
    }

    // Cardio: realistic daily patterns
    // Each day rolls a "training pattern" from these weighted options:
    //   "both"    - 跑步 + 爬山機 (35%) — "全力日"
    //   "run"     - 只跑步         (25%)
    //   "stair"   - 只爬山機       (25%)
    //   "rest"    - 完全休息       (15%) — gives ~85% total attendance
    for (let i = 0; i < dates.length; i++) {
      const roll = rng();
      let pattern: "both" | "run" | "stair" | "rest";
      if (roll < 0.35) pattern = "both";
      else if (roll < 0.60) pattern = "run";
      else if (roll < 0.85) pattern = "stair";
      else pattern = "rest";

      if (pattern === "both" || pattern === "run") {
        const duration = 20 + Math.floor(rng() * 31); // 20-50 min
        const distance = Math.round((duration / 6 + rng() * 1.5) * 10) / 10;
        await sql`
          INSERT INTO running_records (user_id, record_date, duration_minutes, distance_km)
          VALUES (${userId}, ${dates[i]}, ${duration}, ${distance})
        `;
      }

      if (pattern === "both" || pattern === "stair") {
        const duration = 15 + Math.floor(rng() * 21); // 15-35 min
        const level = 8 + Math.floor(rng() * 7); // level 8-14
        await sql`
          INSERT INTO stairmaster_records (user_id, record_date, duration_minutes, level)
          VALUES (${userId}, ${dates[i]}, ${duration}, ${level})
        `;
      }
    }

    // Strength: every 3 days, alternating upper/lower
    // Day 0: upper, Day 3: lower, Day 6: upper ...
    for (let i = 0; i < dates.length; i += 3) {
      const isUpper = (i / 3) % 2 === 0;
      const bodyPart = isUpper ? "upper" : "lower";
      const exercises = isUpper
        ? UPPER_EXERCISES[Math.floor(rng() * UPPER_EXERCISES.length)]
        : LOWER_EXERCISES[Math.floor(rng() * LOWER_EXERCISES.length)];
      const totalSets = 12 + Math.floor(rng() * 5);
      await sql`
        INSERT INTO strength_records (user_id, record_date, body_part, exercises, total_sets)
        VALUES (${userId}, ${dates[i]}, ${bodyPart}, ${exercises}, ${totalSets})
      `;
    }
  }

  console.log("\n✅ Seed completed!");
  console.log(`\n🔑 All users share the password: ${DEFAULT_PASSWORD}`);
  console.log("   Usernames: userA, userB, userC, userD, userE");
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
