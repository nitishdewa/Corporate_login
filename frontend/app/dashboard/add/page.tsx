
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  ArrowLeft,
  UserPlus,
  Loader2,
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
} from "lucide-react";

const RATING_FIELDS = [
  { key: "behaviour", label: "Behaviour", icon: Handshake, color: "blue" },
  { key: "workEfficiency", label: "Work Efficiency", icon: Zap, color: "amber" },
  { key: "productivity", label: "Productivity", icon: TrendingUp, color: "emerald" },
  { key: "learningCapacity", label: "Learning Capacity", icon: Brain, color: "purple" },
  { key: "leadership", label: "Leadership", icon: Crown, color: "orange" },
  { key: "teamwork", label: "Teamwork", icon: Users, color: "cyan" },
  { key: "communication", label: "Communication", icon: MessageCircle, color: "pink" },
  { key: "problemSolving", label: "Problem Solving", icon: Puzzle, color: "indigo" },
  { key: "punctuality", label: "Punctuality", icon: Clock, color: "rose" },
  { key: "creativity", label: "Creativity", icon: Palette, color: "violet" },
];

const INITIAL_FORM = {
  name: "",
  technologies: "",
  behaviour: 0,
  workEfficiency: 0,
  productivity: 0,
  learningCapacity: 0,
  leadership: 0,
  teamwork: 0,
  communication: 0,
  problemSolving: 0,
  punctuality: 0,
  creativity: 0,
  note: "",
};

export default function AddEmployeePage() {
  const router = useRouter();

  const [form, setForm] = useState<any>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const totalScore = RATING_FIELDS.reduce(
    (sum, field) => sum + (Number(form[field.key]) || 0),
    0
  );

  const percentage = (totalScore / 500) * 100;

  function handleChange(key: string, value: string) {
    setForm((prev: any) => ({
      ...prev,
      [key]: value,
    }));
  }

  function setRating(key: string, value: string) {
    const number =
      value === ""
        ? 0
        : Math.min(50, Math.max(0, Number(value) || 0));

    setForm((prev: any) => ({
      ...prev,
      [key]: number,
    }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter employee name");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login again");
      router.push("/login");
      return;
    }

    setLoading(true);
    setError("");

    const payload = {
      ...form,
      name: form.name.trim(),
      technologies: form.technologies
        .split(",")
        .map((t: string) => t.trim())
        .filter(Boolean),
    };

    try {
      const res = await fetch("http://localhost:5000/api/employees", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to add employee");
      }

      alert(
        `Employee added successfully!\nEmployee Code: ${data.employeeCode}`
      );

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">

      {/* HEADER */}

      <header className="sticky top-0 z-20 w-full bg-white/85 backdrop-blur-xl border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">

          <div className="flex items-center justify-between gap-3">

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/25">
                <UserPlus className="w-6 h-6 text-white" />
              </div>

              <div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800">
                  Add Employee
                </h1>
                <p className="text-xs md:text-sm text-slate-500">
                  Employee Performance Management System
                </p>
              </div>
            </div>

            <Link href="/dashboard">
              <Button variant="outline" className="gap-2 border-slate-200 hover:bg-blue-50">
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
                    Enter basic employee details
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

                  <div className="flex-1">
                    <Label className="text-slate-700 font-semibold">
                      Employee Code
                    </Label>

                    <p className="text-sm font-semibold text-blue-700 mt-1">
                      Automatically generated when you save
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      Example: EMP001, EMP002, EMP003
                    </p>
                  </div>

                  <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-white px-3 py-2 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-4 h-4" />
                    Auto Generate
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
                  placeholder="Enter employee full name"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  required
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
                  placeholder="React, Next.js, Node.js, PostgreSQL..."
                  value={form.technologies}
                  onChange={(e) => handleChange("technologies", e.target.value)}
                  className="h-12 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-indigo-500"
                />

                <p className="text-xs text-slate-400">
                  Enter multiple technologies separated by commas.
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
                    Evaluate employee performance across 10 parameters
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
                      <span className="text-blue-200 text-lg">/ 500</span>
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

              {/* RATING CARDS */}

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

                  {RATING_FIELDS.map((field, index) => {
                    const Icon = field.icon;

                    return (
                      <div
                        key={field.key}
                        className="group rounded-xl border border-slate-200 p-4 bg-white hover:border-blue-300 hover:shadow-md transition-all duration-200"
                      >

                        <div className="flex items-center gap-3 mb-3">

                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center group-hover:scale-105 transition-transform">
                            <Icon className="w-5 h-5 text-blue-600" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <Label className="font-semibold text-slate-700">
                              {field.label}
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
                          value={form[field.key]}
                          onChange={(e) =>
                            setRating(field.key, e.target.value)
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

          {/* EMPLOYEE NOTE */}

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
                    Add optional remarks about the employee
                  </p>
                </div>

              </div>

              <Label className="text-slate-700 font-semibold mb-2 block">
                Employee Note (Optional)
              </Label>

              <Input
                placeholder="Enter employee remarks, achievements or feedback..."
                value={form.note}
                onChange={(e) => handleChange("note", e.target.value)}
                className="h-12 rounded-xl bg-slate-50 border-slate-200 focus:bg-white focus:border-blue-500"
              />

            </div>
          </section>

          {/* ERROR MESSAGE */}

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
                disabled={loading}
                className="sm:w-40 h-12 rounded-xl gap-2 border-slate-300 text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={loading}
                className="flex-1 h-12 rounded-xl gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25 transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Saving Employee...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save Employee
                    <UserPlus className="w-4 h-4 ml-1" />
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
