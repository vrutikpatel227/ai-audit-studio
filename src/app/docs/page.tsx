import React from "react";
import Link from "next/link";
import { BookOpen, Shield, FileText, Terminal, ArrowRight } from "lucide-react";
import { PublicNavbar } from "@/components/marketing/public-navbar";
import { PublicFooter } from "@/components/marketing/public-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-[#050507] text-[#FAFAFA] flex flex-col">
      <PublicNavbar />
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div>
          <Badge variant="primary" className="mb-3">
            Platform Documentation
          </Badge>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            AI Audit Studio Documentation
          </h1>
          <p className="mt-3 text-[#94A3B8] max-w-2xl">
            Architecture overview, supported audit targets, security boundaries,
            and Phase 1 frontend preview notes.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[#3B82F6]" />
                Supported Audit Targets
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[#94A3B8] space-y-2 leading-relaxed">
              <p>1. Website URLs (production, staging, or development).</p>
              <p>2. GitHub repositories via authorized read-only access.</p>
              <p>3. ZIP source-code archives unpacked in isolated workers.</p>
              <p>4. REST & OpenAPI 3.1 specifications.</p>
              <p>5. Authorized read-only PostgreSQL database connections.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-[#22C55E]" />
                Non-Destructive Security Posture
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[#94A3B8] space-y-2 leading-relaxed">
              <p>
                All scans default to safe, non-destructive verification against
                authorized targets only.
              </p>
              <p>
                Uploaded source archives are never executed on the application
                server and are isolated inside ephemeral worker sandboxes.
              </p>
            </CardContent>
          </Card>

          <Card id="privacy">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#3B82F6]" />
                Privacy Policy (Summary)
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[#94A3B8] leading-relaxed">
              AI Audit Studio isolates tenant data, encrypts integration
              credentials at rest, redacts secrets from logs, and provides full
              self-service account deletion with cascading cleanup.
            </CardContent>
          </Card>

          <Card id="terms">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#3B82F6]" />
                Terms of Service (Summary)
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-[#94A3B8] leading-relaxed">
              Users must only submit websites, repositories, APIs, and databases
              they own or have explicit written authorization to audit.
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button>
              Open Application Dashboard
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/">
            <Button variant="secondary">Back to Home</Button>
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
