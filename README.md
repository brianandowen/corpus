# Corpus — 健身哲學紀錄系統

> 我們鍛鍊為己，抑或為人？
> A three-week inquiry · 輔仁大學哲學小專題

一個 Next.js 14 全端紀錄系統，五位參與者連續 21 天記錄體重、跑步、爬山機、上下肢重訓，作為哲學辯論「**運動是為了社會性需求（求偶）還是自身需求（健康）**」的實證基礎。

---

## 技術棧

- **框架**：Next.js 14 (App Router) + TypeScript
- **資料庫**：Neon PostgreSQL
- **認證**：NextAuth.js (Credentials)
- **樣式**：Tailwind CSS (自訂 ink/paper 配色 + Cormorant Garamond 字體)
- **圖表**：Recharts
- **部署**：Vercel

---

## 功能

- ✅ 五人帳號系統（NextAuth + bcrypt）
- ✅ 新增四種紀錄：體重、跑步、爬山機、重訓
- ✅ 自己只能新增自己的紀錄，但可瀏覽全體
- ✅ 體重折線圖（五人疊圖）
- ✅ 統計卡片（總紀錄數、累計時長等）
- ✅ 可篩選的紀錄總覽表格
- ✅ 21 天 × 5 人完整假資料種子

---

## 本地啟動

### 1. 安裝套件

```bash
npm install
```

### 2. 設定 Neon 資料庫

1. 到 [neon.tech](https://neon.tech) 建立免費 Postgres 資料庫
2. 複製 connection string
3. 建立 `.env.local`：

```bash
cp .env.example .env.local
```

```env
DATABASE_URL="postgresql://user:pwd@host/db?sslmode=require"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="任意亂數字串"
```

產生 NEXTAUTH_SECRET：
```bash
openssl rand -base64 32
```

### 3. 建立資料表並灌入假資料

```bash
npm run db:init   # 建表
npm run db:seed   # 灌入 5 人 × 21 天的假資料
```

### 4. 啟動

```bash
npm run dev
```

打開 [http://localhost:3000](http://localhost:3000)

### 測試帳號

| 帳號 | 顯示名稱 | 基準體重 | 目標 |
|------|---------|---------|------|
| chen | 陳庭毅 | 77.5 kg | 減脂 |
| cheng | 鄭得諼 | 62.2 kg | 減脂 |
| pan | 潘柏鈞 | 63.0 kg | 減脂 |
| wu | 吳宇燊 | 69.0 → 72.0 kg | 增重 |
| lin | 林家均 | 62.0 kg | 減脂 |
| shih | 施又維 | 79.2 kg | 減脂 |

密碼一律：`fitness2026`

---

## 部署到 Vercel

1. 推到 GitHub
2. 到 [vercel.com](https://vercel.com) import repo
3. 設定環境變數：
   - `DATABASE_URL`
   - `NEXTAUTH_URL`（設成你的 Vercel domain）
   - `NEXTAUTH_SECRET`
4. Deploy

部署後再執行一次種子（本地用 Neon 連線）：
```bash
npm run db:init
npm run db:seed
```

---

## 專案結構

```
src/
├── app/
│   ├── api/                  # API Routes
│   │   ├── auth/[...nextauth]
│   │   ├── users/
│   │   ├── weight/
│   │   ├── running/
│   │   ├── stairmaster/
│   │   └── strength/
│   ├── dashboard/            # 受保護的主控台
│   ├── login/                # 登入頁
│   ├── layout.tsx
│   └── page.tsx              # 哲學感的著陸頁
├── components/
│   ├── TopNav.tsx
│   ├── StatsCards.tsx
│   ├── WeightChart.tsx
│   ├── AddRecordForm.tsx
│   └── RecordsBrowser.tsx
├── lib/
│   ├── auth.ts
│   ├── db.ts
│   └── utils.ts
└── types/
    └── index.ts

scripts/
├── init-db.ts                # 建表
└── seed.ts                   # 灌假資料
```

---

## 資料表 Schema

```sql
users            (id, username, display_name, password_hash, baseline_weight)
weight_records   (id, user_id, record_date, weight_kg)              UNIQUE(user_id, date)
running_records  (id, user_id, record_date, duration_minutes, distance_km, note)
stairmaster_records (id, user_id, record_date, duration_minutes, level, note)
strength_records (id, user_id, record_date, body_part, exercises, total_sets, note)
                  body_part ∈ {'upper', 'lower'}
```

---

_Corpus est instrumentum._
