"use client";

import React from "react";
import { Blocks, CheckCircle2, Link2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAppStore } from "@/features/store/app-store";

export default function IntegrationsPage() {
  const { integrations, toggleIntegration } = useAppStore();

  return (
    <AppShell
      title="Import Integrations"
      description="Connect source repositories, OpenAPI specifications, and read-only databases to import targets for auditing."
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {integrations.map((item) => (
          <Card key={item.id} className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#172338] text-[#3B82F6] border border-slate-700/60">
                    <Blocks className="h-4 w-4" />
                  </div>
                  <CardTitle className="text-base">{item.name}</CardTitle>
                </div>
                <Badge variant={item.connected ? "success" : "default"}>
                  {item.connected ? "Connected" : "Available"}
                </Badge>
              </div>
              <CardDescription className="mt-2">
                {item.description}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {item.connected && item.accountLabel && (
                <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#080D18]/80 px-3 py-2 text-xs text-[#94A3B8]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
                  <span className="truncate font-mono">{item.accountLabel}</span>
                </div>
              )}

              <Button
                variant={item.connected ? "outline" : "primary"}
                size="sm"
                className="w-full"
                onClick={() => toggleIntegration(item.id)}
              >
                <Link2 className="h-3.5 w-3.5" />
                {item.connected ? "Disconnect" : "Connect Integration"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
