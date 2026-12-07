
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import {
  Users,
  Search,
  Plus,
  Pencil,
  Trash2,
  Award,
  TrendingUp,
  UserCircle2,
  Cpu,
  Star,
  Sparkles,
  UserPlus,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const RATING_POINTS = [
  { key: "behaviour", label: "Behaviour", icon: "🤝" },
  { key: "workEfficiency", label: "Work Efficiency", icon: "⚡" },
  { key: "productivity", label: "Productivity", icon: "📈" },
  { key: "learningCapacity", label: "Learning Capacity", icon: "🧠" },
  { key: "leadership", label: "Leadership", icon: "👑" },
  { key: "teamwork", label: "Teamwork", icon: "🤜🤛" },
  { key: "communication", label: "Communication", icon: "💬" },
  { key: "problemSolving", label: "Problem Solving", icon: "🧩" },
  { key: "punctuality", label: "Punctuality", icon: "⏰" },
  { key: "creativity", label: "Creativity", icon: "🎨" },
];

const PAGE_SIZE = 10;

function extractArray(data: any): any[] {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];

  const candidates = [
    "employees",
    "data",
    "results",
    "items",
    "records",
    "users",
    "list",
  ];

  for (const key of candidates) {
    if (Array.isArray(data[key])) return data[key];

    if (data[key] && typeof data[key] === "object") {
      for (const inner of candidates) {
        if (Array.isArray(data[key][inner])) return data[key][inner];
      }
    }
  }

  return [];
}

export default function DashboardPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setErrorMsg("Not logged in. Please login again.");
      setLoading(false);
      router.push("/");
      return;
    }

    if (!API_URL) {
      setErrorMsg("API URL is not configured. Please contact support.");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function fetchEmployees() {
      try {
        setLoading(true);
        setErrorMsg(null);

        const res = await fetch(
          `${API_URL}/api/employees?search=${encodeURIComponent(search)}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            signal: controller.signal,
          }
        );

        const text = await res.text();

        let json: any;

        try {
          json = text ? JSON.parse(text) : {};
        } catch {
          throw new Error("Server returned an invalid response.");
        }

        if (!res.ok) {
          throw new Error(
            json.error || json.message || `HTTP Error ${res.status}`
          );
        }

        const list = extractArray(json);

        setEmployees(list);
      } catch (err: any) {
        if (err.name === "AbortError") return;

        console.error("Employee fetch failed:", err);

        setErrorMsg(err.message || "Failed to load employees.");
        setEmployees([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchEmployees();

    return () => controller.abort();
  }, [search, router]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this employee? 🗑️")) {
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/");
      return;
    }

    if (!API_URL) {
      alert("API URL is not configured.");
      return;
    }

    try {
      const res = await fetch(
        `${API_URL}/api/employees/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const text = await res.text();
      let data: any = {};

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        // Response may be empty or non-JSON.
      }

      if (!res.ok) {
        throw new Error(
          data.error || data.message || `Delete failed: ${res.status}`
        );
      }

      setEmployees((prev) => prev.filter((e) => e.id !== id));
      alert("Employee deleted successfully.");
    } catch (err: any) {
      console.error("Delete failed:", err);
      alert(err.message || "Failed to delete employee.");
    }
  }

  function handleLogout() {
    if (!confirm("Are you sure you want to logout? 👋")) return;

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    router.push("/");
  }

  const calculateTotal = (emp: any) => {
    return RATING_POINTS.reduce(
      (sum, point) => sum + (Number(emp[point.key]) || 0),
      0
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 400) return "from-emerald-500 to-green-600";
    if (score >= 300) return "from-blue-500 to-cyan-600";
    if (score >= 200) return "from-amber-500 to-orange-500";
    return "from-red-500 to-rose-600";
  };

  const stats = useMemo(() => {
    const total = employees.length;

    const avgScore =
      total > 0
        ? Math.round(
            employees.reduce((sum, e) => sum + calculateTotal(e), 0) / total
          )
        : 0;

    const topScorer =
      total > 0
        ? employees.reduce((max, e) =>
            calculateTotal(e) > calculateTotal(max) ? e : max
          )
        : null;

    return { total, avgScore, topScorer };
  }, [employees]);

  const totalPages = Math.max(1, Math.ceil(employees.length / PAGE_SIZE));
  const startIndex = (currentPage - 1) * PAGE_SIZE;

  const paginatedEmployees = employees.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const maxVisible = 5;

    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    const end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }, [currentPage, totalPages]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <header className="sticky top-0 z-20 w-full bg-white/80 backdrop-blur-lg border-b border-slate-200/70 shadow-sm">
        <div className="w-full px-4 md:px-8 py-5 flex flex-col items-center justify-center text-center gap-1 relative">
          <div className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2">
            <Button
              onClick={handleLogout}
              variant="outline"
              className="gap-2 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/30">
              <Users className="w-6 h-6 text-white" />
            </div>

            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
              Employee Dashboard
            </h1>
          </div>

          <p className="text-sm md:text-base text-slate-500">
            Manage your team &amp; performance ratings
          </p>
        </div>
      </header>

      <main className="w-full px-4 md:px-8 py-6 space-y-6">
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-base rounded-xl px-4 py-3">
            ⚠️ {errorMsg} — Console (F12) check karo full details ke liye.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">
                  Total Employees
                </p>
                <p className="text-4xl font-bold text-slate-800 mt-1">
                  {stats.total}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-blue-100">
                <Users className="w-7 h-7 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">
                  Average Score
                </p>

                <p className="text-4xl font-bold text-slate-800 mt-1">
                  {stats.avgScore}
                  <span className="text-lg text-slate-400 font-normal">
                    /500
                  </span>
                </p>
              </div>

              <div className="p-3 rounded-xl bg-emerald-100">
                <TrendingUp className="w-7 h-7 text-emerald-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">
                  Top Performer
                </p>

                <p className="text-xl font-bold text-slate-800 mt-1 truncate max-w-[200px]">
                  {stats.topScorer?.name || "—"}
                </p>

                {stats.topScorer && (
                  <p className="text-sm text-amber-600 font-medium flex items-center gap-1 mt-0.5">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    {calculateTotal(stats.topScorer)} / 500
                  </p>
                )}
              </div>

              <div className="p-3 rounded-xl bg-amber-100 shrink-0">
                <Award className="w-7 h-7 text-amber-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

              <Input
                placeholder="Search by name or employee ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 text-base bg-slate-50 border-slate-200 focus:bg-white transition-colors"
              />
            </div>

            <Link href="/dashboard/add" className="sm:ml-auto">
              <Button className="w-full sm:w-auto text-base bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 gap-2">
                <UserPlus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Employee</span>
                <span className="sm:hidden">Add</span>
              </Button>
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <Table className="w-full">
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-slate-50 to-blue-50/50 hover:bg-slate-50 border-b-2 border-slate-200">
                  <TableHead className="font-semibold text-slate-700 text-base">
                    <div className="flex items-center gap-2">
                      <UserCircle2 className="w-4 h-4" />
                      Employee
                    </div>
                  </TableHead>

                  <TableHead className="font-semibold text-slate-700 text-base">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4" />
                      Technologies
                    </div>
                  </TableHead>

                  <TableHead className="min-w-[380px] font-semibold text-slate-700 text-base">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      Performance Ratings

                      <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        Max 50 each
                      </span>
                    </div>
                  </TableHead>

                  <TableHead className="font-semibold text-slate-700 text-base text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Award className="w-4 h-4" />
                      Total
                    </div>
                  </TableHead>

                  <TableHead className="font-semibold text-slate-700 text-base text-center">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-16">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                        <p className="text-base text-slate-500">
                          Loading employees...
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : employees.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-16">
                      <div className="flex flex-col items-center gap-3">
                        <div className="p-4 rounded-full bg-slate-100">
                          <Users className="w-10 h-10 text-slate-400" />
                        </div>

                        <div>
                          <p className="text-lg font-semibold text-slate-700">
                            No employees found
                          </p>

                          <p className="text-base text-slate-500">
                            Add your first employee to get started
                          </p>
                        </div>

                        <Link href="/dashboard/add">
                          <Button size="sm" className="gap-2 mt-2 text-base">
                            <Plus className="w-4 h-4" />
                            Add Employee
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedEmployees.map((emp) => {
                    const total = calculateTotal(emp);
                    const scoreColor = getScoreColor(total);
                    const percentage = (total / 500) * 100;

                    return (
                      <TableRow
                        key={emp.id}
                        className="hover:bg-blue-50/30 transition-colors"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-base shadow-md shrink-0">
                              {emp.name?.charAt(0)?.toUpperCase() || "?"}
                            </div>

                            <div className="min-w-0">
                              <p className="text-base font-semibold text-slate-800 truncate">
                                {emp.name}
                              </p>

                              <p className="text-sm font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded inline-block mt-0.5">
                                {emp.employeeCode}
                              </p>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-wrap gap-1 max-w-[240px]">
                            {emp.technologies &&
                            Array.isArray(emp.technologies) &&
                            emp.technologies.length > 0 ? (
                              emp.technologies
                                .slice(0, 3)
                                .map((tech: string, i: number) => (
                                  <span
                                    key={i}
                                    className="text-sm font-medium px-2 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100"
                                  >
                                    {tech}
                                  </span>
                                ))
                            ) : (
                              <span className="text-sm text-slate-400">—</span>
                            )}

                            {emp.technologies &&
                              Array.isArray(emp.technologies) &&
                              emp.technologies.length > 3 && (
                                <span className="text-sm font-medium px-2 py-1 rounded-md bg-slate-100 text-slate-600">
                                  +{emp.technologies.length - 3}
                                </span>
                              )}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                            {RATING_POINTS.map((point) => (
                              <div
                                key={point.key}
                                className="flex items-center justify-between gap-2"
                              >
                                <span
                                  className="text-sm text-slate-600 truncate flex items-center gap-1.5 w-[125px]"
                                  title={point.label}
                                >
                                  <span className="text-base">
                                    {point.icon}
                                  </span>
                                  <span className="truncate">
                                    {point.label}
                                  </span>
                                </span>

                                <span className="w-16 h-8 flex items-center justify-center text-sm font-semibold text-slate-700 bg-slate-100 rounded-md border border-slate-200">
                                  {emp[point.key] ?? 0}
                                </span>
                              </div>
                            ))}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col items-center gap-1.5">
                            <div
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r ${scoreColor} text-white font-bold text-base shadow-md`}
                            >
                              <Star className="w-4 h-4 fill-white" />
                              {total}

                              <span className="text-xs font-normal opacity-80">
                                /500
                              </span>
                            </div>

                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full bg-gradient-to-r ${scoreColor} rounded-full transition-all duration-500`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center justify-center gap-2">
                            <Link href={`/dashboard/${emp.id}`}>
                              <Button
                                size="sm"
                                className="h-9 px-3 gap-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white border-0 shadow-sm"
                              >
                                <Pencil className="w-4 h-4" />
                                Edit
                              </Button>
                            </Link>

                            <Button
                              size="sm"
                              onClick={() => handleDelete(emp.id)}
                              className="h-9 px-3 gap-1.5 text-sm bg-red-600 hover:bg-red-700 text-white border-0 shadow-sm"
                            >
                              <Trash2 className="w-4 h-4" />
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {!loading && employees.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-200 bg-slate-50/50">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {startIndex + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-slate-700">
                  {Math.min(startIndex + PAGE_SIZE, employees.length)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {employees.length}
                </span>{" "}
                employees
              </p>

              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="h-9 w-9 p-0"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>

                {pageNumbers.map((page) => (
                  <Button
                    key={page}
                    variant={page === currentPage ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className={`h-9 min-w-9 px-2 text-sm ${
                      page === currentPage
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0 shadow-sm"
                        : ""
                    }`}
                  >
                    {page}
                  </Button>
                ))}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="h-9 w-9 p-0"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="text-center text-sm text-slate-400 py-4">
          💼 Employee Performance Management System
        </div>
      </main>
    </div>
  );
}
