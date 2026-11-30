"use client";

import {
  BellRing,
  Cloud,
  Cpu,
  Database,
  Globe,
  HeartHandshake,
  Lock,
  Mic,
  Server,
  ShieldAlert,
  UserCheck,
  Users,
} from "lucide-react";

const ROLES = [
  {
    title: "Parent / Check-in Author",
    icon: HeartHandshake,
    color: "bg-teal-50 text-teal-800 border-teal-200",
    points: [
      "Submits a simple daily text update",
      "Reports medicines, appointments, household needs, or concerns",
      "Does not need to learn a complex task-management tool",
    ],
  },
  {
    title: "Family Coordinator",
    icon: UserCheck,
    color: "bg-amber-50 text-amber-800 border-amber-200",
    points: [
      "Reviews incoming check-ins and urgent flags",
      "Assigns care tasks to specific siblings or relatives",
      "Tracks open vs. completed needs across cities",
    ],
  },
  {
    title: "Family Member",
    icon: Users,
    color: "bg-indigo-50 text-indigo-800 border-indigo-200",
    points: [
      "Views assigned responsibilities at a glance",
      "Marks tasks as completed with timestamps",
      "Maintains a shared picture of the parent's well-being",
    ],
  },
];

const AWS_STACK = [
  {
    layer: "Frontend & Hosting",
    tech: "Next.js, React, TypeScript + AWS Amplify",
    icon: Globe,
    status: "Round 1 MVP",
  },
  {
    layer: "Backend API",
    tech: "Node.js, TypeScript, Express / Next.js API Routes",
    icon: Server,
    status: "Round 1 MVP",
  },
  {
    layer: "Database",
    tech: "Repository interface → Amazon DynamoDB",
    icon: Database,
    status: "Swap-ready",
  },
  {
    layer: "Urgent Alerts",
    tech: "Amazon SNS notifications on urgent phrases",
    icon: BellRing,
    status: "Post-MVP",
  },
  {
    layer: "Voice & Languages",
    tech: "Amazon S3 + Amazon Transcribe (Hindi & regional)",
    icon: Mic,
    status: "Roadmap",
  },
  {
    layer: "AI Extraction & Auth",
    tech: "Amazon Bedrock + Amazon Cognito family accounts",
    icon: Cpu,
    status: "Roadmap",
  },
];

const API_ENDPOINTS = [
  {
    method: "POST",
    path: "/api/check-ins",
    desc: "Validate update (≤2,000 chars), detect care needs & urgent phrases, generate tasks.",
  },
  {
    method: "GET",
    path: "/api/dashboard",
    desc: "Retrieve newest-first check-ins, tasks, and open/completed/urgent summary counts.",
  },
  {
    method: "PATCH",
    path: "/api/tasks/:id",
    desc: "Assign a task to a family member or toggle status between open and completed.",
  },
  {
    method: "GET",
    path: "/api/health",
    desc: "Verify backend service availability.",
  },
];

export function ArchitectureRoadmapSection() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal-800 ring-1 ring-teal-200">
              <Cloud className="h-3.5 w-3.5" />
              AWS Campus to Cloud · Round 1 Blueprint
            </span>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-slate-900">
              Architecture, Roles &amp; Safety Boundaries
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Built as a focused, reliable text-first MVP with clean AWS
              extension points for DynamoDB, Transcribe, Bedrock, and SNS.
            </p>
          </div>
        </div>
      </section>

      {/* User Roles */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {ROLES.map((role) => {
          const Icon = role.icon;
          return (
            <div
              key={role.title}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
            >
              <div
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold ${role.color}`}
              >
                <Icon className="h-4 w-4" />
                <span>{role.title}</span>
              </div>
              <ul className="mt-4 space-y-2 text-sm text-slate-600">
                {role.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      {/* AWS Stack & API Contract */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-7">
          <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-slate-900">
            AWS &amp; Application Stack
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {AWS_STACK.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.layer}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <Icon className="h-4 w-4 text-teal-700" />
                      {item.layer}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{item.tech}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5">
          <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-slate-900">
            Live Backend API Contract
          </h3>
          <div className="mt-4 space-y-2.5">
            {API_ENDPOINTS.map((ep) => (
              <div
                key={ep.path}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="rounded bg-teal-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {ep.method}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {ep.path}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{ep.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Validation & Safety Boundaries */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <div className="flex items-center gap-2 text-slate-900">
              <ShieldAlert className="h-5 w-5 text-amber-600" />
              <h3 className="font-[family-name:var(--font-display)] text-base font-bold">
                Clinical &amp; Safety Boundary
              </h3>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              SaathCare is a <strong>coordination aid</strong>, not a medical
              diagnostic or treatment tool. Urgent phrases (chest pain,
              difficulty breathing, severe bleeding, unconscious, fall) trigger
              immediate family visibility and advise contacting emergency
              services.
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 text-slate-900">
              <Lock className="h-5 w-5 text-teal-700" />
              <h3 className="font-[family-name:var(--font-display)] text-base font-bold">
                Validation &amp; Privacy Guardrails
              </h3>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Backend endpoints reject empty check-ins, missing author names,
              updates over 2,000 characters, and invalid task statuses. The
              prototype uses fictional demo data and avoids collecting Aadhaar
              numbers, exact home addresses, or medical documents.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
