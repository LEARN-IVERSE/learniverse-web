"use client";

import { Bot, Flame, Lock, Sparkles, Star, Timer, UserPlus, Users } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { ErrorState } from "@/components/states/error-state";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { useApi } from "@/features/learn/use-api";
import { adminStatsAiUsage, adminStatsOverview, adminStatsStudents } from "@/lib/api-client";
import { cn } from "@/lib/utils";

type Period = "7d" | "30d" | "all";
type Sort = "time" | "stars" | "points" | "ai_tokens";

const PERIODS: [Period, string][] = [
  ["7d", "7 ngày"],
  ["30d", "30 ngày"],
  ["all", "Toàn bộ"],
];
const SORTS: [Sort, string][] = [
  ["time", "Thời gian học"],
  ["stars", "Số sao"],
  ["points", "Điểm đóng góp"],
  ["ai_tokens", "Token AI"],
];
const ACTIVITY: Record<string, string> = {
  theory: "Lý thuyết",
  exercise: "Bài tập",
  ai_teaching: "Dạy AI",
  review: "Ôn tập",
  practice: "Luyện tập chung",
};

const studyChart = { minutes: { label: "Phút học", color: "#2563eb" } } satisfies ChartConfig;
const tokenChart = {
  input: { label: "Token vào", color: "#7c3aed" },
  output: { label: "Token ra", color: "#c4b5fd" },
} satisfies ChartConfig;

const compactNumber = new Intl.NumberFormat("vi-VN", { notation: "compact" });
/** Axis label for large token counts, e.g. "52 N". */
const compact = (n: number) => compactNumber.format(n);

/** "1 giờ 5 phút" from seconds. */
export function duration(seconds: number): string {
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m} phút`;
  return `${Math.floor(m / 60)} giờ ${m % 60} phút`;
}

/** "1.200 / 800" input and output tokens. */
export function tokens(input: number, output: number): string {
  return `${input.toLocaleString("vi-VN")} / ${output.toLocaleString("vi-VN")}`;
}

const shortDay = (iso: string) => {
  const [, m, d] = iso.split("-");
  return `${d}/${m}`;
};

function Card({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  hint?: string;
}) {
  return (
    <div className="rounded-[1.5rem] bg-white p-4 ring-1 ring-slate-100">
      <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        {icon} {label}
      </p>
      <p className="mt-1 font-heading text-2xl font-bold text-slate-900">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="space-y-3 rounded-[1.5rem] bg-white p-4 ring-1 ring-slate-100">
      <header>
        <h2 className="font-heading text-lg font-bold text-slate-900">{title}</h2>
        {note && <p className="text-xs text-muted-foreground">{note}</p>}
      </header>
      {children}
    </section>
  );
}

/** /admin/dashboard: users, study, results, AI usage and a per-learner table (admins only). */
export function DashboardAdmin() {
  const [period, setPeriod] = useState<Period>("30d");
  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Khoảng thời gian" className="flex flex-wrap gap-2">
        {PERIODS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={period === key}
            onClick={() => setPeriod(key)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold ring-1",
              period === key
                ? "bg-blue-600 text-white ring-blue-600"
                : "bg-white text-slate-700 ring-slate-200",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <Overview period={period} />
      <AiUsage period={period} />
      <Students period={period} />
    </div>
  );
}

function Overview({ period }: { period: Period }) {
  const [data, retry] = useApi(`admin:stats:overview:${period}`, () =>
    adminStatsOverview({ query: { range: period } }),
  );
  if (data.status === "error") return <ErrorState onRetry={retry} />;
  if (data.status === "loading") return <p className="text-sm text-muted-foreground">Đang tải số liệu…</p>;
  const o = data.data;
  const byDay = o.study_by_day.map((d) => ({ day: shortDay(d.day), minutes: Math.round(d.seconds / 60) }));
  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card
          icon={<Users aria-hidden className="size-4" />}
          label="Tài khoản"
          value={o.users.by_role.student + o.users.by_role.teacher + o.users.by_role.admin}
          hint={`${o.users.by_role.student} học sinh · ${o.users.by_role.teacher} giáo viên · ${o.users.by_role.admin} quản trị`}
        />
        <Card
          icon={<UserPlus aria-hidden className="size-4" />}
          label="Đăng ký mới"
          value={o.users.new_in_period}
        />
        <Card
          icon={<Sparkles aria-hidden className="size-4" />}
          label="Đang hoạt động"
          value={o.users.active_in_period}
          hint="Có học hoặc làm bài trong kỳ"
        />
        <Card icon={<Lock aria-hidden className="size-4" />} label="Bị khóa" value={o.users.locked} />
      </div>

      <Section title="Học tập">
        <div className="grid gap-3 sm:grid-cols-3">
          <Card
            icon={<Timer aria-hidden className="size-4" />}
            label="Tổng thời gian học"
            value={duration(o.study_seconds)}
          />
          <Card
            icon={<Flame aria-hidden className="size-4" />}
            label="Đang giữ chuỗi ngày học"
            value={o.streaks.active_learners}
            hint={`Chuỗi dài nhất hiện tại: ${o.streaks.longest_current} ngày`}
          />
          <Card
            icon={<Star aria-hidden className="size-4" />}
            label="Điểm đóng góp đang có"
            value={o.contribution_points}
          />
        </div>
        <ChartContainer
          config={studyChart}
          className="h-56 w-full"
          aria-label="Biểu đồ thời gian học theo ngày"
        >
          <BarChart data={byDay} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={16} />
            <YAxis tickLine={false} axisLine={false} width={32} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="minutes" fill="var(--color-minutes)" radius={4} />
          </BarChart>
        </ChartContainer>
        <table className="w-full text-sm">
          <caption className="sr-only">Học tập theo môn</caption>
          <thead>
            <tr className="text-left text-xs text-slate-500">
              <th className="py-1">Môn</th>
              <th className="py-1">Thời gian học</th>
              <th className="py-1">Bài hoàn thành</th>
              <th className="py-1">Sao</th>
            </tr>
          </thead>
          <tbody>
            {o.study_by_subject.map((s) => (
              <tr key={s.code} className="border-t border-slate-100">
                <td className="py-1.5 font-semibold">{s.name}</td>
                <td className="py-1.5">{duration(s.seconds)}</td>
                <td className="py-1.5">{s.completed_lessons}</td>
                <td className="py-1.5">{o.stars.by_subject[s.code] ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="Kết quả" note={`${o.stars.total} sao được cấp trong kỳ`}>
        <ul className="flex flex-wrap gap-2 text-sm">
          {Object.entries(ACTIVITY).map(([key, label]) => (
            <li key={key} className="rounded-full bg-amber-50 px-3 py-1 text-amber-900 ring-1 ring-amber-200">
              {label}: <b>{o.stars.by_activity[key] ?? 0}</b> sao
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

function AiUsage({ period }: { period: Period }) {
  const [data, retry] = useApi(`admin:stats:ai:${period}`, () =>
    adminStatsAiUsage({ query: { range: period } }),
  );
  if (data.status === "error") return <ErrorState onRetry={retry} />;
  if (data.status === "loading") return null;
  const a = data.data;
  const byDay = a.tokens_by_day.map((d) => ({
    day: shortDay(d.day),
    input: d.input_tokens,
    output: d.output_tokens,
  }));
  return (
    <Section
      title="Sử dụng AI"
      note="Tính theo số lần gọi và số token; số tiền thật xem ở Google Cloud Billing."
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card icon={<Bot aria-hidden className="size-4" />} label="Câu hỏi gửi AI" value={a.messages} />
        <Card icon={<Bot aria-hidden className="size-4" />} label="Ảnh gửi AI" value={a.images} />
        <Card icon={<Bot aria-hidden className="size-4" />} label="Phiên Dạy AI" value={a.teach_sessions} />
        <Card
          icon={<Bot aria-hidden className="size-4" />}
          label="Token vào / ra"
          value={`${a.input_tokens.toLocaleString("vi-VN")} / ${a.output_tokens.toLocaleString("vi-VN")}`}
        />
      </div>
      {byDay.length > 0 && (
        <ChartContainer
          config={tokenChart}
          className="h-48 w-full"
          aria-label="Biểu đồ số token AI theo ngày"
        >
          <BarChart data={byDay} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={16} />
            <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={compact} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="input" stackId="tokens" fill="var(--color-input)" />
            <Bar dataKey="output" stackId="tokens" fill="var(--color-output)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] text-sm">
          <caption className="text-left text-xs font-semibold text-slate-500">
            10 tài khoản dùng AI nhiều nhất
          </caption>
          <thead>
            <tr className="text-left text-xs text-slate-500">
              <th className="py-1">Tài khoản</th>
              <th className="py-1">Câu hỏi</th>
              <th className="py-1">Ảnh</th>
              <th className="py-1">Token vào / ra</th>
            </tr>
          </thead>
          <tbody>
            {a.top_users.map((u) => (
              <tr key={u.user_id} className="border-t border-slate-100">
                <td className="py-1.5">
                  <b>{u.name}</b> <span className="text-muted-foreground">{u.email}</span>
                </td>
                <td className="py-1.5">{u.messages}</td>
                <td className="py-1.5">{u.images}</td>
                <td className="py-1.5">{tokens(u.input_tokens, u.output_tokens)}</td>
              </tr>
            ))}
            {a.top_users.length === 0 && (
              <tr>
                <td colSpan={4} className="py-2 text-muted-foreground">
                  Chưa có ai dùng AI trong kỳ này.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function Students({ period }: { period: Period }) {
  const [draft, setDraft] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("time");
  const [page, setPage] = useState(1);
  const [data, retry] = useApi(`admin:stats:students:${period}:${q}:${sort}:${page}`, () =>
    adminStatsStudents({ query: { range: period, q, sort, page } }),
  );
  return (
    <Section
      title="Từng học sinh"
      note="Thời gian, bài hoàn thành, sao và AI tính trong kỳ; chuỗi và điểm là hiện tại."
    >
      <div className="flex flex-wrap items-center gap-2">
        <form
          aria-label="Tìm học sinh"
          className="flex min-w-0 flex-1 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setQ(draft);
            setPage(1);
          }}
        >
          <input
            type="search"
            aria-label="Tên hoặc email học sinh"
            placeholder="Tìm theo tên hoặc email…"
            className="min-w-0 flex-1 rounded-full bg-white px-4 py-2 text-sm ring-1 ring-slate-200"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button
            type="submit"
            className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Tìm
          </button>
        </form>
        <label className="flex items-center gap-1 text-sm">
          Sắp xếp theo
          <select
            aria-label="Sắp xếp theo"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as Sort);
              setPage(1);
            }}
            className="rounded-lg bg-white px-2 py-1 ring-1 ring-slate-200"
          >
            {SORTS.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {data.status === "error" && <ErrorState onRetry={retry} />}
      {data.status === "loading" && <p className="text-sm text-muted-foreground">Đang tải…</p>}
      {data.status === "ready" && (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-sm">
              <caption className="sr-only">Bảng từng học sinh</caption>
              <thead>
                <tr className="text-left text-xs text-slate-500">
                  <th className="py-1">Học sinh</th>
                  <th className="py-1">Thời gian học</th>
                  <th className="py-1">Bài hoàn thành</th>
                  <th className="py-1">Sao</th>
                  <th className="py-1">Chuỗi</th>
                  <th className="py-1">Điểm</th>
                  <th className="py-1">Câu hỏi AI</th>
                  <th className="py-1">Token AI vào / ra</th>
                  <th className="py-1">Đăng nhập gần nhất</th>
                </tr>
              </thead>
              <tbody>
                {data.data.items.map((s) => (
                  <tr key={s.user_id} className="border-t border-slate-100">
                    <td className="py-1.5">
                      <b>{s.name}</b>
                      {s.is_locked && <span className="ml-1 text-xs text-rose-700">(bị khóa)</span>}
                      <br />
                      <span className="text-xs text-muted-foreground">{s.email}</span>
                    </td>
                    <td className="py-1.5">{duration(s.study_seconds)}</td>
                    <td className="py-1.5">{s.completed_lessons}</td>
                    <td className="py-1.5">{s.stars}</td>
                    <td className="py-1.5">{s.streak}</td>
                    <td className="py-1.5">{s.points}</td>
                    <td className="py-1.5">{s.ai_messages}</td>
                    <td className="py-1.5">{tokens(s.ai_input_tokens, s.ai_output_tokens)}</td>
                    <td className="py-1.5 text-xs">
                      {s.last_login_at ? new Date(s.last_login_at).toLocaleDateString("vi-VN") : "—"}
                    </td>
                  </tr>
                ))}
                {data.data.items.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-2 text-muted-foreground">
                      Không có học sinh nào khớp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {data.data.pages > 1 && (
            <nav aria-label="Phân trang học sinh" className="flex items-center justify-end gap-2 text-sm">
              <button
                type="button"
                disabled={data.data.page <= 1}
                onClick={() => setPage(data.data.page - 1)}
                className="rounded-full px-3 py-1 ring-1 ring-slate-200 disabled:opacity-40"
              >
                Trang trước
              </button>
              <span>
                Trang {data.data.page}/{data.data.pages}
              </span>
              <button
                type="button"
                disabled={data.data.page >= data.data.pages}
                onClick={() => setPage(data.data.page + 1)}
                className="rounded-full px-3 py-1 ring-1 ring-slate-200 disabled:opacity-40"
              >
                Trang sau
              </button>
            </nav>
          )}
        </>
      )}
    </Section>
  );
}
