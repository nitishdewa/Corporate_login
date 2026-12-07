
"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import {
  Loader2,
  ArrowLeft,
  User,
  Code2,
  Sparkles,
  Award,
  FileText,
  Save,
  X,
  Users,
  Calculator,
  CheckCircle2,
  TrendingUp,
  BriefcaseBusiness,
  Brain,
  Crown,
  Handshake,
  MessageCircle,
  Puzzle,
  Clock,
  Palette,
  Zap,
  Pencil,
} from "lucide-react";

const RATING_POINTS = [
  { key: "behaviour", label: "Behaviour", icon: Handshake },
  { key: "workEfficiency", label: "Work Efficiency", icon: Zap },
  { key: "productivity", label: "Productivity", icon: TrendingUp },
  { key: "learningCapacity", label: "Learning Capacity", icon: Brain },
  { key: "leadership", label: "Leadership", icon: Crown },
  { key: "teamwork", label: "Teamwork", icon: Users },
  { key: "communication", label: "Communication", icon: MessageCircle },
  { key: "problemSolving", label: "Problem Solving", icon: Puzzle },
  { key: "punctuality", label: "Punctuality", icon: Clock },
  { key: "creativity", label: "Creativity", icon: Palette },
];

export default function EditEmployeePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();

  const resolvedParams = use(params);
  const id = resolvedParams.id;

  const [formData, setFormData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // FETCH EMPLOYEE

  useEffect(() => {
    const fetchEmployee = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const res = await fetch(
          `http://localhost:5000/api/employees/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.ok) {
          throw new Error("Employee details could not be loaded");
        }

        const data = await res.json();

        if (Array.isArray(data.technologies)) {
          data.technologies = data.technologies.join(", ");
        }

        setFormData(data);
      } catch (err: any) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [id, router]);

  // CALCULATE TOTAL SCORE

  const totalScore = formData
    ? RATING_POINTS.reduce(
        (sum, point) =>
          sum + (Number(formData[point.key]) || 0),
        0
      )
    : 0;

  const percentage = (totalScore / 500) * 100;

  // HANDLE INPUT CHANGE

  const handleChange = (key: string, value: string) => {
    setFormData((prev: any) => ({
      ...prev,
      [key]: value,
    }));
  };

  // HANDLE RATING CHANGE

  const handleRatingChange = (key: string, value: string) => {
    const number =
      value === ""
        ? 0
        : Math.min(50, Math.max(0, Number(value) || 0));

    setFormData((prev: any) => ({
      ...prev,
      [key]: number,
    }));
  };

  // SAVE CHANGES

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.name?.trim()) {
      setError("Please enter employee name");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        ...formData,
        name: formData.name.trim(),
        technologies: formData.technologies
          .split(",")
          .map((t: string) => t.trim())
          .filter(Boolean),
      };

      const res = await fetch(
        `http://localhost:5000/api/employees/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Employee update failed");
      }

      alert("Employee details updated successfully!");

      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  // LOADING SCREEN

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="p-4 rounded-2xl bg-white shadow-lg mb-4">
          <Loader2 className="w-9 h-9 text-blue-600 animate-spin" />
        </div>
        <p className="font-semibold text-slate-700">
          Loading Employee Details...
        </p>
        <p className="text-sm text-slate-400 mt-1">
          Please wait
        </p>
      </div>
    );
  }

  // ERROR SCREEN

  if (error && !formData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-8 text-center max-w-md w-full">
          <div className="mx-auto w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mb-4">
            <X className="w-7 h-7 text-red-600" />
          </div>

          <h2 className="text-xl font-bold text-slate-800">
            Employee Not Found
          </h2>

          <p className="text-sm text-red-500 mt-2">
            {error}
          </p>

          <Link href="/dashboard">
            <Button className="mt-6 bg-blue-600 hover:bg-blue-700 gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!formData) return null;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">

      {/* HEADER */}

      <header className="sticky top-0 z-20 w-full bg-white/85 backdrop-blur-xl border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">

          <div className="flex items-center justify-between gap-3">

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25">
                <Pencil className="w-6 h-6 text-white" />
              </div>

              <div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800">
                  Edit Employee
                </h1>
                <p className="text-xs md:text-sm text-slate-500">
                  Update employee details and performance
                </p>
              </div>
            </div>

            <Link href="/dashboard">
              <Button
                variant="outline"
                className="gap-2 border-slate-200 hover:bg-blue-50"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
                <span className="sm:hidden">Back</span>
              </Button>
            </Link>

          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}

      <main className="max-w-5xl mx-auto px-4 md:px-8 py-7">

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* EMPLOYEE INFORMATION */}

          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

            <div className="p-5 md:p-6 border-b border-slate-100 bg-gradient-to-r from-blue-50/80 to-indigo-50/50">

              <div className="flex items-center gap-3">

                <div className="p-3 rounded-xl bg-blue-100">
                  <User className="w-5 h-5 text-blue-600" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Employee Information
                  </h2>
                  <p className="text-sm text-slate-500">
                    Update basic employee details
                  </p>
                </div>

              </div>
            </div>

            <div className="p-5 md:p-6 space-y-6">

              {/* EMPLOYEE CODE */}

              <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-4">

                <div className="flex items-center gap-3">

                  <div className="p-2.5 rounded-lg bg-white shadow-sm">
                    <Code2 className="w-5 h-5 text-blue-600" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <Label className="text-slate-700 font-semibold">
                      Employee Code
                    </Label>

                    <p className="text-lg font-bold text-blue-700 mt-1 font-mono">
                      {formData.employeeCode || "N/A"}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      Employee identification code
                    </p>
                  </div>

                  <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-white px-3 py-2 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-4 h-4" />
                    Verified
                  </div>

                </div>
              </div>

              {/* NAME */}

              <div className="space-y-2">

                <Label className="flex items-center gap-2 text-slate-700 font-semibold">
                  <User className="w-4 h-4 text-blue-600" />
                  Employee Full Name *
                </Label>

                <Input
                  name="name"
                  value={formData.name || ""}
                  onChange={(e) =>
                    handleChange("name", e.target.value)
                  }
                  required
                  placeholder="Enter employee full name"
                  className="h-12 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500"
                />

              </div>

              {/* TECHNOLOGIES */}

              <div className="space-y-2">

                <Label className="flex items-center gap-2 text-slate-700 font-semibold">
                  <BriefcaseBusiness className="w-4 h-4 text-indigo-600" />
                  Technologies / Skills
                </Label>

                <Input
                  name="technologies"
                  value={formData.technologies || ""}
                  onChange={(e) =>
                    handleChange("technologies", e.target.value)
                  }
                  placeholder="React, Next.js, Node.js..."
                  className="h-12 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-indigo-500"
                />

                <p className="text-xs text-slate-400">
                  Separate multiple technologies using commas.
                </p>

              </div>

            </div>
          </section>

          {/* PERFORMANCE RATINGS */}

          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

            <div className="p-5 md:p-6 border-b border-slate-100 bg-gradient-to-r from-indigo-50/80 to-purple-50/50">

              <div className="flex items-center gap-3">

                <div className="p-3 rounded-xl bg-indigo-100">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Performance Ratings
                  </h2>
                  <p className="text-sm text-slate-500">
                    Update employee performance across 10 parameters
                  </p>
                </div>

              </div>
            </div>

            <div className="p-5 md:p-6 space-y-6">

              {/* SCORE SUMMARY */}

              <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white shadow-lg shadow-blue-500/20">

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                  <div>
                    <div className="flex items-center gap-2 text-blue-100 text-sm">
                      <Award className="w-4 h-4" />
                      Total Performance Score
                    </div>

                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-4xl font-bold tabular-nums">
                        {totalScore}
                      </span>
                      <span className="text-blue-200 text-lg">
                        / 500
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-white/15 rounded-xl px-4 py-3">
                    <Calculator className="w-7 h-7 text-blue-100" />

                    <div>
                      <p className="text-xs text-blue-100">
                        Overall Score
                      </p>
                      <p className="text-xl font-bold">
                        {Math.round(percentage)}%
                      </p>
                    </div>
                  </div>

                </div>

                <div className="mt-5">
                  <div className="flex justify-between text-xs text-blue-100 mb-2">
                    <span>Performance Progress</span>
                    <span>{totalScore} / 500</span>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-white/20 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>

              </div>

              {/* INDIVIDUAL RATINGS */}

              <div>

                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-slate-800">
                    Individual Ratings
                  </h3>

                  <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                    Maximum 50 each
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  {RATING_POINTS.map((point, index) => {
                    const Icon = point.icon;

                    return (
                      <div
                        key={point.key}
                        className="group rounded-xl border border-slate-200 p-4 bg-white hover:border-blue-300 hover:shadow-md transition-all duration-200"
                      >

                        <div className="flex items-center gap-3 mb-3">

                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center group-hover:scale-105 transition-transform">
                            <Icon className="w-5 h-5 text-blue-600" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <Label className="font-semibold text-slate-700">
                              {point.label}
                            </Label>
                            <p className="text-xs text-slate-400">
                              Rating {index + 1} of 10
                            </p>
                          </div>

                          <span className="text-xs font-semibold text-slate-400">
                            / 50
                          </span>

                        </div>

                        <Input
                          type="number"
                          min={0}
                          max={50}
                          name={point.key}
                          value={formData[point.key] ?? 0}
                          onChange={(e) =>
                            handleRatingChange(
                              point.key,
                              e.target.value
                            )
                          }
                          className="h-11 text-center text-lg font-bold rounded-lg bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500"
                        />

                      </div>
                    );
                  })}

                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-100 p-3 text-sm text-amber-800">
                <Sparkles className="w-4 h-4 shrink-0" />
                <p>
                  Each parameter has a maximum score of 50. Overall maximum score is 500.
                </p>
              </div>

            </div>
          </section>

          {/* ADDITIONAL INFORMATION */}

          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

            <div className="p-5 md:p-6">

              <div className="flex items-center gap-3 mb-5">

                <div className="p-3 rounded-xl bg-amber-100">
                  <FileText className="w-5 h-5 text-amber-600" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Additional Information
                  </h2>
                  <p className="text-sm text-slate-500">
                    Update employee remarks and feedback
                  </p>
                </div>

              </div>

              <Label className="text-slate-700 font-semibold mb-2 block">
                Employee Note (Optional)
              </Label>

              <Input
                name="note"
                value={formData.note || ""}
                onChange={(e) =>
                  handleChange("note", e.target.value)
                }
                placeholder="Enter employee remarks, achievements or feedback..."
                className="h-12 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500"
              />

            </div>
          </section>

          {/* ERROR */}

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-center gap-3 text-sm text-red-600">
              <X className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          {/* ACTION BUTTONS */}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">

            <div className="flex flex-col-reverse sm:flex-row gap-3">

              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/dashboard")}
                disabled={saving}
                className="sm:w-40 h-12 rounded-xl gap-2 border-slate-300 text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={saving}
                className="flex-1 h-12 rounded-xl gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25 transition-all"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Updating Employee...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save Changes
                    <CheckCircle2 className="w-4 h-4 ml-1" />
                  </>
                )}
              </Button>

            </div>

            <p className="text-center text-xs text-slate-400 mt-4">
              Employee Performance Management System
            </p>

          </div>

        </form>

      </main>
    </div>
  );
}
