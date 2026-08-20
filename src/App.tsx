import { useState } from "react";
import { Home, Camera, BarChart2, CalendarDays, Plus } from "lucide-react";
import Onboarding from "./screens/Onboarding";
import BudgetScreen from "./screens/BudgetScreen";
import ScanScreen from "./screens/ScanScreen";
import ChartsScreen from "./screens/ChartsScreen";
import AddExpenseScreen from "./screens/AddExpenseScreen";
import CalendarScreen from "./screens/CalendarScreen";
import type { UserProfile, Category } from "./types";
import { DEFAULT_CATEGORIES, DEFAULT_INCOME } from "./types";

type Tab = "budget" | "scan" | "charts" | "calendar";

const TABS: { id: Tab; Icon: React.ElementType; label: string }[] = [
  { id: "budget",   Icon: Home,         label: "ホーム" },
  { id: "scan",     Icon: Camera,       label: "読み取り" },
  { id: "charts",   Icon: BarChart2,    label: "グラフ" },
  { id: "calendar", Icon: CalendarDays, label: "カレンダー" },
];

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [tab, setTab] = useState<Tab>("budget");
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [showAdd, setShowAdd] = useState(false);

  function handleOnboardingDone(p: UserProfile) {
    setProfile(p);
    setCategories(p.categories.map((c) => ({ ...c, spent: 0 })));
  }

  function addExpense(catId: string, amount: number) {
    setCategories((prev) =>
      prev.map((c) => (c.id === catId ? { ...c, spent: c.spent + amount } : c))
    );
    setShowAdd(false);
  }

  if (!profile) {
    return <Onboarding onDone={handleOnboardingDone} />;
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#fdf8f0", fontFamily: "var(--font-hand)" }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-50 border-b-2"
        style={{ background: "rgba(253,248,240,0.9)", backdropFilter: "blur(12px)", borderColor: "#e8d9c0" }}
      >
        <div className="max-w-lg mx-auto px-5 h-14 flex items-center justify-between">
          <span style={{ fontFamily: "var(--font-hand)", fontSize: 17, color: "#5c4a2a", fontWeight: 600 }}>
            {profile.name ? `${profile.name}の家計簿` : "ズボラ家計簿"}
          </span>
          <div
            className="px-3 py-1 rounded-full"
            style={{ background: "#ffe066", border: "2px solid #d4a800", boxShadow: "1px 2px 0px #d4a800" }}
          >
            <span style={{ fontFamily: "var(--font-hand)", fontSize: 12, color: "#7a5c00", fontWeight: 600 }}>
              貯金 ¥{profile.savings.toLocaleString("ja-JP")}
            </span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 pb-24">
        {tab === "budget"   && <BudgetScreen profile={profile} categories={categories} onAddExpense={() => setShowAdd(true)} />}
        {tab === "scan"     && <ScanScreen onDone={addExpense} categories={categories} />}
        {tab === "charts"   && <ChartsScreen categories={categories} profile={profile} />}
        {tab === "calendar" && <CalendarScreen />}
      </main>

      {/* Floating add button */}
      <button
        onClick={() => setShowAdd(true)}
        className="fixed z-50 flex items-center justify-center transition-all active:scale-90"
        style={{
          bottom: 72,
          right: 20,
          width: 52,
          height: 52,
          borderRadius: "50%",
          background: "#f5a623",
          border: "2.5px solid #e8921a",
          boxShadow: "0 4px 14px rgba(245,166,35,0.45), 3px 4px 0px #e8921a",
        }}
        aria-label="支出を入力"
      >
        <Plus size={24} color="white" strokeWidth={2.5} />
      </button>

      {/* Bottom tab bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 border-t-2 z-40"
        style={{ background: "rgba(253,248,240,0.95)", backdropFilter: "blur(16px)", borderColor: "#e8d9c0" }}
      >
        <div className="max-w-lg mx-auto flex justify-around items-center py-2 px-2">
          {TABS.map(({ id, Icon, label }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                className="flex flex-col items-center gap-1 px-4 py-2 rounded-[14px] transition-all"
                style={{
                  background: active ? "#ffe066" : "transparent",
                  border: active ? "2px solid #d4a800" : "2px solid transparent",
                  boxShadow: active ? "1px 2px 0px #d4a800" : "none",
                  minWidth: 60,
                }}
              >
                <Icon size={20} color={active ? "#7a5c00" : "#b0946a"} strokeWidth={active ? 2.5 : 1.8} />
                <span
                  style={{
                    fontFamily: "var(--font-hand)",
                    fontSize: 10,
                    fontWeight: active ? 600 : 400,
                    color: active ? "#7a5c00" : "#b0946a",
                  }}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Add expense modal overlay */}
      {showAdd && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end"
          style={{ background: "rgba(61,46,0,0.35)", backdropFilter: "blur(2px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowAdd(false); }}
        >
          <div
            className="rounded-t-[28px] overflow-y-auto"
            style={{ background: "#fdf8f0", maxHeight: "90vh", boxShadow: "0 -4px 24px rgba(0,0,0,0.12)" }}
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full" style={{ background: "#ddc9a8" }} />
            </div>
            <AddExpenseScreen categories={categories} onSubmit={addExpense} />
          </div>
        </div>
      )}
    </div>
  );
}
