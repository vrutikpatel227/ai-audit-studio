"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AUDIT_TREND_DATA } from "@/services/mock/mock-data";
import type { AuditSession, Finding } from "@/types";

const TOOLTIP_STYLE = {
  backgroundColor: "#0C0D12",
  border: "1px solid rgba(255,255,255,0.14)",
  borderRadius: "12px",
  fontSize: "12px",
  color: "#FAFAFA",
};

export function HealthScoreTrendChart() {
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={AUDIT_TREND_DATA}
          margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
        >
          <defs>
            <linearGradient id="healthGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis
            dataKey="week"
            stroke="#71717A"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={[50, 100]}
            stroke="#71717A"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Area
            type="monotone"
            dataKey="healthScore"
            name="Avg Health Score"
            stroke="#3B82F6"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#healthGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FindingsTrendChart() {
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={AUDIT_TREND_DATA}
          margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis
            dataKey="week"
            stroke="#71717A"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#71717A"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Bar
            dataKey="critical"
            name="Critical"
            fill="#EF4444"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="high"
            name="High"
            fill="#F59E0B"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PostureRadarChart({ audits }: { audits: AuditSession[] }) {
  const axes = [
    { id: "security", label: "Security" },
    { id: "performance", label: "Performance" },
    { id: "website", label: "Website" },
    { id: "seo", label: "SEO" },
    { id: "accessibility", label: "Accessibility" },
    { id: "api", label: "API" },
  ];

  const data = axes.map((ax) => {
    const scores = audits
      .flatMap((a) => a.modules)
      .filter((m) => m.moduleId === ax.id && m.score !== null)
      .map((m) => m.score as number);
    const avg =
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 80;
    return { subject: ax.label, score: avg, fullMark: 100 };
  });

  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
          <PolarGrid stroke="rgba(255,255,255,0.1)" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: "#A1A1AA", fontSize: 11 }}
          />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Radar
            name="Module Posture"
            dataKey="score"
            stroke="#06B6D4"
            fill="#06B6D4"
            fillOpacity={0.25}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SeverityDonutChart({ findings }: { findings: Finding[] }) {
  const counts = [
    {
      name: "Critical",
      value: findings.filter((f) => f.severity === "critical").length,
      color: "#EF4444",
    },
    {
      name: "High",
      value: findings.filter((f) => f.severity === "high").length,
      color: "#F59E0B",
    },
    {
      name: "Medium",
      value: findings.filter((f) => f.severity === "medium").length,
      color: "#3B82F6",
    },
    {
      name: "Low",
      value: findings.filter((f) => f.severity === "low").length,
      color: "#10B981",
    },
  ].filter((d) => d.value > 0);

  const chartData =
    counts.length > 0
      ? counts
      : [{ name: "Clean", value: 1, color: "#10B981" }];

  return (
    <div className="h-60 w-full flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={78}
            paddingAngle={3}
            dataKey="value"
          >
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={entry.color} stroke="none" />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP_STYLE} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
