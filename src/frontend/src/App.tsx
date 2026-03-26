import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Link,
  Moon,
  RotateCcw,
  Scissors,
  Search,
  Share2,
  Sun,
  Trash2,
  Upload,
  UserPlus,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const INITIAL_STAFF = [
  "Meera Singh Shekhawat",
  "Gudiya Singh Radhod",
  "Neelam Choudhary",
  "Pinky",
  "Chitra Joshi",
  "Kiran",
  "Priya Khanna",
  "Ritu Rathadia",
  "Somashree Samntha",
  "Rojina Bano",
  "Anshu Choudhary",
  "Nancy",
  "Prachi Agrawal",
  "Urmila Kumawat",
  "Kanchan Rathore",
  "Sonam Sain",
  "Priti Gupta",
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const STAFF_COLORS = [
  { bg: "oklch(0.92 0.06 302)", text: "oklch(0.38 0.14 302)" },
  { bg: "oklch(0.92 0.07 145)", text: "oklch(0.38 0.14 145)" },
  { bg: "oklch(0.94 0.07 230)", text: "oklch(0.38 0.14 230)" },
  { bg: "oklch(0.94 0.07 60)", text: "oklch(0.44 0.14 60)" },
  { bg: "oklch(0.94 0.07 27)", text: "oklch(0.44 0.16 27)" },
  { bg: "oklch(0.93 0.07 340)", text: "oklch(0.42 0.16 340)" },
  { bg: "oklch(0.93 0.06 190)", text: "oklch(0.38 0.12 190)" },
  { bg: "oklch(0.93 0.06 100)", text: "oklch(0.42 0.14 100)" },
  { bg: "oklch(0.93 0.06 265)", text: "oklch(0.42 0.14 265)" },
  { bg: "oklch(0.93 0.07 10)", text: "oklch(0.44 0.16 10)" },
];

type SignStatus = "done" | "notdone" | "holiday" | null;

function getDaysInMonth(month: number, year: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getDayLabel(day: number): string {
  const suffix =
    day === 1 || day === 21 || day === 31
      ? "st"
      : day === 2 || day === 22
        ? "nd"
        : day === 3 || day === 23
          ? "rd"
          : "th";
  return `${day}${suffix}`;
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// 1 slot per day (same staff does morning + evening)
function getStartOffset(
  month: number,
  year: number,
  staffCount: number,
): number {
  if (staffCount === 0) return 0;
  const baseYear = 2020;
  const baseMonth = 0;
  let y = baseYear;
  let m = baseMonth;
  let totalDays = 0;
  while (y < year || (y === year && m < month)) {
    totalDays += getDaysInMonth(m, y);
    m++;
    if (m > 11) {
      m = 0;
      y++;
    }
  }
  return (totalDays * 1) % staffCount;
}

function StatusButton({
  shiftKey,
  status,
  onToggle,
  ocid,
}: {
  shiftKey: string;
  status: SignStatus;
  onToggle: (key: string) => void;
  ocid: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggle(shiftKey)}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all hover:scale-105 active:scale-95"
      style={
        status === "done"
          ? { background: "oklch(0.88 0.1 145)", color: "oklch(0.32 0.12 145)" }
          : status === "notdone"
            ? {
                background: "oklch(0.93 0.08 27)",
                color: "oklch(0.42 0.18 27)",
              }
            : status === "holiday"
              ? {
                  background: "oklch(0.95 0.1 85)",
                  color: "oklch(0.44 0.16 75)",
                }
              : {
                  background: "oklch(var(--muted))",
                  color: "oklch(var(--muted-foreground))",
                }
      }
      aria-label={status ?? "Mark status"}
      data-ocid={ocid}
    >
      {status === "done" ? (
        <>
          <CheckCircle2 className="w-3.5 h-3.5" />
          Done
        </>
      ) : status === "notdone" ? (
        <>
          <XCircle className="w-3.5 h-3.5" />
          Not Done
        </>
      ) : status === "holiday" ? (
        <span>🌴 Holiday</span>
      ) : (
        <span className="text-muted-foreground">— Tap</span>
      )}
    </button>
  );
}

// ─── Read-only view ───────────────────────────────────────────────────────────
function ReadOnlyView() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const staffList: string[] = loadFromStorage("ssas_staff", [...INITIAL_STAFF]);
  const signed: Record<string, SignStatus> = loadFromStorage("ssas_signed", {});

  const todayMonth = today.getMonth();
  const todayYear = today.getFullYear();
  const tomorrowMonth = tomorrow.getMonth();
  const tomorrowYear = tomorrow.getFullYear();

  // Today: single staff for both shifts
  const todayOffset = getStartOffset(todayMonth, todayYear, staffList.length);
  const todayDayIndex = today.getDate() - 1;
  const todayStaffIdx =
    staffList.length > 0 ? (todayOffset + todayDayIndex) % staffList.length : 0;
  const todayStaff = staffList[todayStaffIdx] ?? "(no staff)";

  // Tomorrow: single staff
  const tomorrowOffset = getStartOffset(
    tomorrowMonth,
    tomorrowYear,
    staffList.length,
  );
  const tomorrowDayIndex = tomorrow.getDate() - 1;
  const tomorrowStaffIdx =
    staffList.length > 0
      ? (tomorrowOffset + tomorrowDayIndex) % staffList.length
      : 0;
  const tomorrowStaff = staffList[tomorrowStaffIdx] ?? "(no staff)";

  // Today's status keys
  const todayDateKey = `${todayYear}-${String(todayMonth + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const todayMorningStatus: SignStatus =
    signed[`${todayDateKey}-morning`] ?? null;
  const todayEveningStatus: SignStatus =
    signed[`${todayDateKey}-evening`] ?? null;

  const todayLabel = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const tomorrowLabel = tomorrow.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function statusBadge(status: SignStatus) {
    if (status === "done")
      return (
        <span
          className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{
            background: "oklch(0.88 0.1 145)",
            color: "oklch(0.32 0.12 145)",
          }}
        >
          <CheckCircle2 className="w-3 h-3" /> Done
        </span>
      );
    if (status === "notdone")
      return (
        <span
          className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{
            background: "oklch(0.93 0.08 27)",
            color: "oklch(0.42 0.18 27)",
          }}
        >
          <XCircle className="w-3 h-3" /> Not Done
        </span>
      );
    if (status === "holiday")
      return (
        <span
          className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{
            background: "oklch(0.95 0.1 85)",
            color: "oklch(0.44 0.16 75)",
          }}
        >
          🌴 Holiday
        </span>
      );
    return (
      <span className="text-xs text-muted-foreground">— Abhi tak nahi</span>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: "oklch(var(--primary))" }}
          >
            <Scissors className="w-4 h-4 text-white" />
          </div>
          <span
            className="text-lg font-bold tracking-tight flex-1"
            style={{ color: "oklch(var(--primary))" }}
          >
            Swachh Salon Abhiyan
          </span>
        </div>
      </header>

      <div className="bg-hero-purple w-full py-6 px-4">
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Aaj ki Duty 🧹
          </h1>
          <p className="text-white/70 text-sm mt-1">{todayLabel}</p>
        </div>
      </div>

      <main className="flex-1 py-6 px-4">
        <div className="max-w-lg mx-auto space-y-4">
          {/* Today */}
          <div className="bg-card rounded-xl shadow-card overflow-hidden border border-border">
            <div
              className="px-5 py-3 border-b border-border"
              style={{ background: "oklch(0.97 0.02 302 / 0.4)" }}
            >
              <h2
                className="font-bold text-base"
                style={{ color: "oklch(var(--primary))" }}
              >
                📅 Aaj — {today.getDate()} {MONTHS[todayMonth]}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Duty:{" "}
                <span className="font-semibold text-foreground">
                  {todayStaff}
                </span>
              </p>
            </div>
            <div className="divide-y divide-border">
              {/* Morning shift */}
              <div className="flex items-center gap-4 px-5 py-4">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: "oklch(0.95 0.08 75)" }}
                >
                  ☀️
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider">
                    Subah (Morning)
                  </p>
                  <p className="text-base font-semibold text-foreground mt-0.5">
                    {todayStaff}
                  </p>
                </div>
                <div>{statusBadge(todayMorningStatus)}</div>
              </div>
              {/* Evening shift */}
              <div className="flex items-center gap-4 px-5 py-4">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: "oklch(0.92 0.06 265)" }}
                >
                  🌙
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                    Sham (Evening)
                  </p>
                  <p className="text-base font-semibold text-foreground mt-0.5">
                    {todayStaff}
                  </p>
                </div>
                <div>{statusBadge(todayEveningStatus)}</div>
              </div>
            </div>
          </div>

          {/* Tomorrow */}
          <div className="bg-card rounded-xl shadow-card overflow-hidden border border-border">
            <div
              className="px-5 py-3 border-b border-border"
              style={{ background: "oklch(0.97 0.01 230 / 0.4)" }}
            >
              <h2 className="font-bold text-base text-foreground">
                📅 Kal — {tomorrow.getDate()} {MONTHS[tomorrowMonth]}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Duty:{" "}
                <span className="font-semibold text-foreground">
                  {tomorrowStaff}
                </span>
              </p>
            </div>
            <div className="divide-y divide-border">
              <div className="flex items-center gap-4 px-5 py-4">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: "oklch(0.95 0.08 75)" }}
                >
                  ☀️
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider">
                    Subah (Morning)
                  </p>
                  <p className="text-base font-semibold text-foreground mt-0.5">
                    {tomorrowStaff}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 px-5 py-4">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: "oklch(0.92 0.06 265)" }}
                >
                  🌙
                </div>
                <div>
                  <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                    Sham (Evening)
                  </p>
                  <p className="text-base font-semibold text-foreground mt-0.5">
                    {tomorrowStaff}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tomorrow label */}
          <p className="text-xs text-muted-foreground text-center">
            {tomorrowLabel}
          </p>

          {/* Info note */}
          <div
            className="rounded-xl px-5 py-4 text-sm text-center border"
            style={{
              background: "oklch(0.97 0.02 302 / 0.3)",
              borderColor: "oklch(0.85 0.06 302)",
              color: "oklch(0.45 0.12 302)",
            }}
          >
            🔒 Yeh link sirf dekhne ke liye hai — editing ke liye app kholen
          </div>
        </div>
      </main>

      <footer className="py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground transition-colors"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const isReadOnly =
    new URLSearchParams(window.location.search).get("readonly") === "1";

  if (isReadOnly) {
    return <ReadOnlyView />;
  }

  return <MainApp />;
}

function MainApp() {
  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [signed, setSigned] = useState<Record<string, SignStatus>>(() =>
    loadFromStorage("ssas_signed", {}),
  );
  const [staffList, setStaffList] = useState<string[]>(() =>
    loadFromStorage("ssas_staff", [...INITIAL_STAFF]),
  );
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    loadFromStorage("ssas_notes", {}),
  );
  const [showManageStaff, setShowManageStaff] = useState(false);
  const [newStaffName, setNewStaffName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [darkMode, setDarkMode] = useState(() =>
    loadFromStorage("ssas_dark", false),
  );
  const [swapA, setSwapA] = useState("");
  const [swapB, setSwapB] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  const currentYear = today.getFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1];
  const daysInMonth = getDaysInMonth(selectedMonth, selectedYear);
  const isCurrentMonthYear =
    selectedMonth === today.getMonth() && selectedYear === today.getFullYear();

  // Compute continuous rotation offset from Jan 2020 epoch (1 slot per day)
  const startOffset = useMemo(() => {
    return getStartOffset(selectedMonth, selectedYear, staffList.length);
  }, [selectedMonth, selectedYear, staffList.length]);

  useEffect(() => {
    localStorage.setItem("ssas_signed", JSON.stringify(signed));
  }, [signed]);
  useEffect(() => {
    localStorage.setItem("ssas_staff", JSON.stringify(staffList));
  }, [staffList]);
  useEffect(() => {
    localStorage.setItem("ssas_notes", JSON.stringify(notes));
  }, [notes]);
  useEffect(() => {
    localStorage.setItem("ssas_dark", JSON.stringify(darkMode));
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (loadFromStorage("ssas_dark", false))
      document.documentElement.classList.add("dark");
  }, []);

  const toggleSign = (key: string) => {
    setSigned((prev) => {
      const cur = prev[key];
      if (!cur) return { ...prev, [key]: "done" };
      if (cur === "done") return { ...prev, [key]: "notdone" };
      if (cur === "notdone") return { ...prev, [key]: "holiday" };
      return { ...prev, [key]: null };
    });
  };

  const addStaff = () => {
    const name = newStaffName.trim();
    if (!name) return;
    setStaffList((prev) => [...prev, name]);
    setNewStaffName("");
  };

  const removeStaff = (index: number) => {
    setStaffList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSwap = () => {
    if (!swapA || !swapB || swapA === swapB) return;
    setStaffList((prev) => {
      const arr = [...prev];
      const ia = arr.indexOf(swapA);
      const ib = arr.indexOf(swapB);
      if (ia === -1 || ib === -1) return prev;
      [arr[ia], arr[ib]] = [arr[ib], arr[ia]];
      return arr;
    });
    setSwapA("");
    setSwapB("");
  };

  const handleBackup = () => {
    const data = { staffList, signed, notes };
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `swachh-salon-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data.staffList) setStaffList(data.staffList);
        if (data.signed) setSigned(data.signed);
        if (data.notes) setNotes(data.notes);
      } catch {
        alert("Invalid backup file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleCopyShareLink = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?readonly=1`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    });
  };

  // Aggregate all shifts for WhatsApp / header counts
  const allSignedValues = Object.values(signed);
  const doneCount = allSignedValues.filter((v) => v === "done").length;
  const notDoneCount = allSignedValues.filter((v) => v === "notdone").length;
  const holidayCount = allSignedValues.filter((v) => v === "holiday").length;

  const handleWhatsAppShare = () => {
    const monthName = MONTHS[selectedMonth];
    const appUrl = window.location.href;
    const message = `🧹 *Swachh Salon Abhiyan*\n📅 ${monthName} ${selectedYear} — Duty Chart\n\n☀️ Subah + 🌙 Sham (2 shifts/day, same staff)\n✅ Done: ${doneCount}\n❌ Not Done: ${notDoneCount}\n🌴 Holiday: ${holidayCount}\n👥 Staff: ${staffList.length}\n\n🔗 App link: ${appUrl}`;
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  // Build days data — ONE staff per day (same staff for both morning and evening)
  const allDays = useMemo(() => {
    return Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const dateKey = `${selectedYear}-${String(selectedMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const staffIdx =
        staffList.length > 0 ? (startOffset + i) % staffList.length : 0;
      const staffName =
        staffList.length > 0 ? staffList[staffIdx] : "(no staff)";
      return {
        day,
        dateKey,
        staffIdx,
        staffName,
      };
    });
  }, [daysInMonth, selectedYear, selectedMonth, staffList, startOffset]);

  // Filter by search
  const visibleDays = allDays.filter(
    ({ staffName }) =>
      !searchQuery ||
      staffName.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Attendance summary: aggregate done/notdone/holiday per staff across both shifts
  const summaryMap: Record<
    string,
    { done: number; notdone: number; holiday: number }
  > = {};
  for (const name of staffList) {
    summaryMap[name] = { done: 0, notdone: 0, holiday: 0 };
  }
  for (const { dateKey, staffName } of allDays) {
    const mStatus = signed[`${dateKey}-morning`];
    const eStatus = signed[`${dateKey}-evening`];
    if (staffName && summaryMap[staffName]) {
      if (mStatus) summaryMap[staffName][mStatus]++;
      if (eStatus) summaryMap[staffName][eStatus]++;
    }
  }
  const summaryEntries = Object.entries(summaryMap).filter(
    ([, v]) => v.done + v.notdone + v.holiday > 0,
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header
        className="bg-card border-b border-border sticky top-0 z-10 print:hidden"
        data-ocid="app.panel"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: "oklch(var(--primary))" }}
          >
            <Scissors className="w-4 h-4 text-white" />
          </div>
          <span
            className="text-lg font-bold tracking-tight flex-1"
            style={{ color: "oklch(var(--primary))" }}
          >
            Swachh Salon Abhiyan
          </span>
          <button
            type="button"
            onClick={() => setDarkMode((v) => !v)}
            className="p-2 rounded-full hover:bg-muted transition-colors"
            aria-label="Toggle dark mode"
            data-ocid="app.toggle"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-foreground" />
            ) : (
              <Moon className="w-4 h-4 text-foreground" />
            )}
          </button>
        </div>
      </header>

      <div className="bg-hero-purple w-full py-6 px-4 sm:px-6 print:hidden">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Apne Salon Ki Safai Daily Karein 🧹
          </h1>
          <p className="text-white/60 text-sm mt-1">
            {doneCount} done &middot; {notDoneCount} not done &middot;{" "}
            {holidayCount} holiday &middot; {daysInMonth * 2} shifts total (☀️
            Subah + 🌙 Sham)
          </p>
        </div>
      </div>

      <main className="flex-1 py-6 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="bg-card rounded-xl shadow-card overflow-hidden">
            {/* Controls */}
            <div className="flex flex-wrap items-center gap-3 px-5 py-4 border-b border-border print:hidden">
              <div className="flex items-center gap-2 flex-1 flex-wrap">
                <Select
                  value={String(selectedMonth)}
                  onValueChange={(v) => setSelectedMonth(Number(v))}
                >
                  <SelectTrigger
                    className="w-36 border-border"
                    data-ocid="roster.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MONTHS.map((m, i) => (
                      <SelectItem key={m} value={String(i)}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={String(selectedYear)}
                  onValueChange={(v) => setSelectedYear(Number(v))}
                >
                  <SelectTrigger
                    className="w-24 border-border"
                    data-ocid="roster.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((y) => (
                      <SelectItem key={y} value={String(y)}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-base font-semibold text-foreground hidden sm:block">
                  {MONTHS[selectedMonth]} {selectedYear}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  onClick={() => {
                    setSelectedMonth(today.getMonth());
                    setSelectedYear(today.getFullYear());
                  }}
                  variant="outline"
                  size="sm"
                  className="border-primary text-primary hover:bg-accent"
                  data-ocid="roster.button"
                >
                  Today
                </Button>
                <Button
                  onClick={() => window.print()}
                  variant="outline"
                  size="sm"
                  className="border-primary text-primary hover:bg-accent flex items-center gap-1.5"
                  data-ocid="roster.download_button"
                >
                  <Download className="w-3.5 h-3.5" />
                  Print
                </Button>
                <Button
                  onClick={handleWhatsAppShare}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1.5 border-[#25D366] text-[#25D366] hover:bg-[#25D366]/10"
                  data-ocid="roster.share_button"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  WhatsApp
                </Button>
                <Button
                  onClick={handleCopyShareLink}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1.5"
                  style={
                    linkCopied
                      ? {
                          borderColor: "oklch(0.55 0.15 145)",
                          color: "oklch(0.38 0.14 145)",
                          background: "oklch(0.92 0.07 145)",
                        }
                      : {
                          borderColor: "oklch(var(--primary))",
                          color: "oklch(var(--primary))",
                        }
                  }
                  data-ocid="roster.secondary_button"
                >
                  <Link className="w-3.5 h-3.5" />
                  {linkCopied ? "✓ Copied!" : "Share Link"}
                </Button>
                <Button
                  onClick={handleBackup}
                  variant="outline"
                  size="sm"
                  className="border-border text-foreground hover:bg-muted flex items-center gap-1.5"
                  data-ocid="roster.secondary_button"
                >
                  <Download className="w-3.5 h-3.5" />
                  Backup
                </Button>
                <Button
                  onClick={() => restoreInputRef.current?.click()}
                  variant="outline"
                  size="sm"
                  className="border-border text-foreground hover:bg-muted flex items-center gap-1.5"
                  data-ocid="roster.upload_button"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Restore
                </Button>
                <input
                  ref={restoreInputRef}
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={handleRestore}
                />
                <Button
                  onClick={() => setShowManageStaff((v) => !v)}
                  variant="outline"
                  size="sm"
                  className="border-border text-foreground hover:bg-muted flex items-center gap-1.5"
                  data-ocid="staff.open_modal_button"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Staff
                  {showManageStaff ? (
                    <ChevronUp className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                </Button>
              </div>
            </div>

            {/* Manage Staff Panel */}
            {showManageStaff && (
              <div
                className="px-5 py-4 border-b border-border bg-muted/30 print:hidden"
                data-ocid="staff.panel"
              >
                <h2 className="text-sm font-semibold text-foreground mb-3">
                  Staff Members
                  <span
                    className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full text-primary-foreground"
                    style={{ background: "oklch(var(--primary))" }}
                  >
                    {staffList.length}
                  </span>
                </h2>
                <div className="flex gap-2 mb-3">
                  <Input
                    placeholder="Enter staff name…"
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addStaff()}
                    className="flex-1 text-sm"
                    data-ocid="staff.input"
                  />
                  <Button
                    onClick={addStaff}
                    size="sm"
                    className="text-primary-foreground flex items-center gap-1.5"
                    style={{ background: "oklch(var(--primary))" }}
                    data-ocid="staff.submit_button"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Add
                  </Button>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1 pr-1 mb-4">
                  {staffList.map((name, index) => {
                    const color = STAFF_COLORS[index % STAFF_COLORS.length];
                    return (
                      <div
                        key={name}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-card border border-border"
                        data-ocid={`staff.item.${index + 1}`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold flex-shrink-0"
                            style={{ background: color.bg, color: color.text }}
                          >
                            {index + 1}
                          </span>
                          <span className="text-sm text-foreground">
                            {name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeStaff(index)}
                          className="p-1 rounded text-destructive hover:bg-destructive/10 transition-colors"
                          aria-label={`Remove ${name}`}
                          data-ocid={`staff.delete_button.${index + 1}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t border-border pt-3">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5" />
                    Swap Duties
                  </h3>
                  <div className="flex flex-wrap gap-2 items-center">
                    <Select value={swapA} onValueChange={setSwapA}>
                      <SelectTrigger
                        className="w-44 text-sm"
                        data-ocid="staff.select"
                      >
                        <SelectValue placeholder="Staff A" />
                      </SelectTrigger>
                      <SelectContent>
                        {staffList.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <span className="text-muted-foreground">↔</span>
                    <Select value={swapB} onValueChange={setSwapB}>
                      <SelectTrigger
                        className="w-44 text-sm"
                        data-ocid="staff.select"
                      >
                        <SelectValue placeholder="Staff B" />
                      </SelectTrigger>
                      <SelectContent>
                        {staffList.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={handleSwap}
                      size="sm"
                      disabled={!swapA || !swapB || swapA === swapB}
                      style={{ background: "oklch(var(--primary))" }}
                      className="text-primary-foreground"
                      data-ocid="staff.secondary_button"
                    >
                      Swap
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Search */}
            <div className="px-5 py-3 border-b border-border print:hidden">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search staff name…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 text-sm"
                  data-ocid="roster.search_input"
                />
              </div>
            </div>

            {/* Print-only header */}
            <div className="hidden print:block px-5 py-4 border-b border-border">
              <h2 className="text-xl font-bold text-center">
                Swachh Salon Abhiyan
              </h2>
              <p className="text-center text-sm text-gray-600">
                {MONTHS[selectedMonth]} {selectedYear} — Duty Chart (☀️ Subah +
                🌙 Sham)
              </p>
              <div className="flex justify-center gap-4 mt-2 text-xs">
                <span>✅ Done = Green</span>
                <span>❌ Not Done = Red</span>
                <span>🌴 Holiday = Yellow</span>
                <span>☀️ = Subah (Morning) &nbsp; 🌙 = Sham (Evening)</span>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto" id="duty-table-section">
              <table className="w-full min-w-[560px]">
                <thead>
                  <tr className="bg-muted">
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-20">
                      Date
                    </th>
                    <th className="text-left px-3 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-24">
                      Shift
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Staff Name
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-28">
                      Status
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground w-44 print:hidden">
                      Notes
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleDays.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-8 text-muted-foreground text-sm"
                        data-ocid="roster.empty_state"
                      >
                        No results for &quot;{searchQuery}&quot;
                      </td>
                    </tr>
                  ) : (
                    visibleDays.map(({ day, dateKey, staffIdx, staffName }) => {
                      const isToday =
                        isCurrentMonthYear && day === today.getDate();
                      const morningKey = `${dateKey}-morning`;
                      const eveningKey = `${dateKey}-evening`;
                      const mStatus = signed[morningKey];
                      const eStatus = signed[eveningKey];
                      const staffColor =
                        STAFF_COLORS[staffIdx % STAFF_COLORS.length];
                      const todayBorder = isToday
                        ? { borderLeft: "4px solid oklch(var(--primary))" }
                        : { borderLeft: "4px solid transparent" };

                      return [
                        // Morning row
                        <tr
                          key={`${day}-morning`}
                          data-ocid={`roster.item.${day}`}
                          className="transition-colors border-b border-border/40"
                          style={{
                            ...todayBorder,
                            background: isToday
                              ? "oklch(0.97 0.02 70)"
                              : "oklch(0.99 0.015 70 / 0.5)",
                          }}
                        >
                          {/* Date cell — spans 2 rows */}
                          <td className="px-4 py-2.5 align-top" rowSpan={2}>
                            <div className="flex flex-col gap-0.5">
                              <span
                                className={[
                                  "text-sm tabular-nums",
                                  isToday
                                    ? "text-primary font-bold"
                                    : "text-foreground",
                                ].join(" ")}
                              >
                                {getDayLabel(day)}
                              </span>
                              {isToday && (
                                <span
                                  className="text-xs font-medium px-1.5 py-0.5 rounded-full text-primary-foreground w-fit"
                                  style={{
                                    background: "oklch(var(--primary))",
                                  }}
                                >
                                  Today
                                </span>
                              )}
                            </div>
                          </td>
                          {/* Shift label */}
                          <td className="px-3 py-2.5">
                            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                              ☀️ Subah
                            </span>
                          </td>
                          {/* Staff */}
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-2">
                              <span
                                className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold flex-shrink-0"
                                style={{
                                  background: staffColor.bg,
                                  color: staffColor.text,
                                }}
                              >
                                {staffList.length > 0 ? staffIdx + 1 : "-"}
                              </span>
                              <span className="text-sm text-foreground">
                                {staffName}
                              </span>
                            </div>
                          </td>
                          {/* Status */}
                          <td className="px-4 py-2.5 text-center">
                            <StatusButton
                              shiftKey={morningKey}
                              status={mStatus}
                              onToggle={toggleSign}
                              ocid={`roster.toggle.${day}`}
                            />
                          </td>
                          {/* Notes */}
                          <td className="px-4 py-2.5 print:hidden">
                            <input
                              type="text"
                              placeholder="Note…"
                              value={notes[morningKey] ?? ""}
                              onChange={(e) =>
                                setNotes((prev) => ({
                                  ...prev,
                                  [morningKey]: e.target.value,
                                }))
                              }
                              className="w-full text-xs rounded-md border border-border bg-background px-2 py-1 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                              data-ocid="roster.input"
                            />
                          </td>
                        </tr>,
                        // Evening row
                        <tr
                          key={`${day}-evening`}
                          className="transition-colors"
                          style={{
                            ...todayBorder,
                            background: isToday
                              ? "oklch(0.95 0.02 240)"
                              : "oklch(0.97 0.01 240 / 0.5)",
                          }}
                        >
                          {/* Shift label */}
                          <td className="px-3 py-2.5">
                            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                              🌙 Sham
                            </span>
                          </td>
                          {/* Staff (same as morning) */}
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-2">
                              <span
                                className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold flex-shrink-0"
                                style={{
                                  background: staffColor.bg,
                                  color: staffColor.text,
                                }}
                              >
                                {staffList.length > 0 ? staffIdx + 1 : "-"}
                              </span>
                              <span className="text-sm text-foreground">
                                {staffName}
                              </span>
                            </div>
                          </td>
                          {/* Status */}
                          <td className="px-4 py-2.5 text-center">
                            <StatusButton
                              shiftKey={eveningKey}
                              status={eStatus}
                              onToggle={toggleSign}
                              ocid={`roster.toggle.${day}`}
                            />
                          </td>
                          {/* Notes */}
                          <td className="px-4 py-2.5 print:hidden">
                            <input
                              type="text"
                              placeholder="Note…"
                              value={notes[eveningKey] ?? ""}
                              onChange={(e) =>
                                setNotes((prev) => ({
                                  ...prev,
                                  [eveningKey]: e.target.value,
                                }))
                              }
                              className="w-full text-xs rounded-md border border-border bg-background px-2 py-1 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                              data-ocid="roster.input"
                            />
                          </td>
                        </tr>,
                      ];
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer summary */}
            <div className="px-5 py-3 border-t border-border bg-muted/30 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">
                {daysInMonth} days &middot; {staffList.length} staff &middot;{" "}
                {daysInMonth * 2} shifts
              </span>
              <div className="flex items-center gap-3 flex-wrap">
                <span
                  className="text-xs font-medium flex items-center gap-1"
                  style={{ color: "oklch(0.38 0.14 145)" }}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {doneCount} done
                </span>
                <span
                  className="text-xs font-medium flex items-center gap-1"
                  style={{ color: "oklch(0.48 0.18 27)" }}
                >
                  <XCircle className="w-3 h-3" />
                  {notDoneCount} not done
                </span>
                <span
                  className="text-xs font-medium"
                  style={{ color: "oklch(0.44 0.16 75)" }}
                >
                  🌴 {holidayCount} holiday
                </span>
              </div>
            </div>
          </div>

          {/* Attendance Summary */}
          <div className="bg-card rounded-xl shadow-card overflow-hidden print:hidden">
            <button
              type="button"
              onClick={() => setShowSummary((v) => !v)}
              className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-muted/30 transition-colors"
              data-ocid="summary.open_modal_button"
            >
              <span className="font-semibold text-foreground text-sm">
                Attendance Summary — {MONTHS[selectedMonth]} {selectedYear}
              </span>
              {showSummary ? (
                <ChevronUp className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              )}
            </button>
            {showSummary && (
              <div className="px-5 pb-5" data-ocid="summary.panel">
                {summaryEntries.length === 0 ? (
                  <p
                    className="text-sm text-muted-foreground py-4 text-center"
                    data-ocid="summary.empty_state"
                  >
                    No status marked yet for this month.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {summaryEntries.map(([name, counts], idx) => {
                      const staffIdx = staffList.indexOf(name);
                      const color =
                        STAFF_COLORS[
                          (staffIdx >= 0 ? staffIdx : idx) % STAFF_COLORS.length
                        ];
                      return (
                        <div
                          key={name}
                          className="rounded-lg border border-border p-3 flex items-start gap-3"
                          data-ocid={`summary.item.${idx + 1}`}
                        >
                          <span
                            className="inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold flex-shrink-0 mt-0.5"
                            style={{ background: color.bg, color: color.text }}
                          >
                            {staffIdx >= 0 ? staffIdx + 1 : idx + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {name}
                            </p>
                            <div className="flex gap-2 mt-1 flex-wrap">
                              <span
                                className="text-xs px-1.5 py-0.5 rounded"
                                style={{
                                  background: "oklch(0.88 0.1 145)",
                                  color: "oklch(0.32 0.12 145)",
                                }}
                              >
                                ✓ {counts.done} done
                              </span>
                              <span
                                className="text-xs px-1.5 py-0.5 rounded"
                                style={{
                                  background: "oklch(0.93 0.08 27)",
                                  color: "oklch(0.42 0.18 27)",
                                }}
                              >
                                ✗ {counts.notdone}
                              </span>
                              {counts.holiday > 0 && (
                                <span
                                  className="text-xs px-1.5 py-0.5 rounded"
                                  style={{
                                    background: "oklch(0.95 0.1 85)",
                                    color: "oklch(0.44 0.16 75)",
                                  }}
                                >
                                  🌴 {counts.holiday}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="py-4 text-center text-xs text-muted-foreground print:hidden">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground transition-colors"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
