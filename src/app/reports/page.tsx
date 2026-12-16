"use client";

import React, { useState } from "react";
import { CheckCircle2, Download, Eye, FileText, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { PDF_REPORT_SECTIONS } from "@/constants/modules";
import { useAppStore } from "@/features/store/app-store";
import { formatDate } from "@/lib/utils";
import type { AuditReport, ReportType } from "@/types";

const REPORT_TYPE_LABEL: Record<ReportType, string> = {
  executive: "Executive Report",
  technical: "Technical Report",
  complete_enterprise: "Complete Enterprise Report",
};

export default function ReportsPage() {
  const {
    reports,
    audits,
    projects,
    createReport,
    deleteReport,
    downloadReportPdf,
    getReportPdfUrl,
    backendConnected,
  } = useAppStore();
  const [previewReport, setPreviewReport] = useState<AuditReport | null>(null);
  const [deletingReport, setDeletingReport] = useState<AuditReport | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [selectedAuditId, setSelectedAuditId] = useState(
    audits.find((a) => a.status === "completed")?.id ?? audits[0]?.id ?? ""
  );
  const [reportType, setReportType] = useState<ReportType>(
    "complete_enterprise"
  );
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const completedAudits = audits.filter((a) => a.status === "completed");

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const audit = audits.find((a) => a.id === selectedAuditId);
    const project = projects.find((p) => p.id === audit?.projectId);
    if (!audit || !project) return;
    createReport({ project, audit, reportType });
    setGenerateOpen(false);
  };

  const handleMockDownload = async (report: AuditReport) => {
    if (backendConnected) {
      await downloadReportPdf(report);
      setDownloadNotice(`Downloaded "${report.id}.pdf" from backend.`);
      setTimeout(() => setDownloadNotice(null), 4000);
      return;
    }
    setDownloadNotice(
      `Demo Mode: Sign in at /login to download real generated PDFs from the FastAPI backend.`
    );
    setTimeout(() => setDownloadNotice(null), 5000);
  };

  const handleOpenPreview = async (report: AuditReport) => {
    setPreviewReport(report);
    if (pdfBlobUrl) {
      URL.revokeObjectURL(pdfBlobUrl);
      setPdfBlobUrl(null);
    }
    if (backendConnected) {
      setLoadingPdf(true);
      try {
        const url = await getReportPdfUrl(report);
        setPdfBlobUrl(url);
      } finally {
        setLoadingPdf(false);
      }
    }
  };

  const handleClosePreview = () => {
    if (pdfBlobUrl) {
      URL.revokeObjectURL(pdfBlobUrl);
      setPdfBlobUrl(null);
    }
    setPreviewReport(null);
  };

  return (
    <AppShell
      title="Reports"
      description="Executive, Technical, and Complete Enterprise PDF audit deliverables."
      actions={
        <Button size="sm" onClick={() => setGenerateOpen(true)}>
          <Plus className="h-4 w-4" />
          Generate Report
        </Button>
      }
    >
      {downloadNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#3B82F6]/40 bg-[#3B82F6]/10 px-4 py-3 text-xs text-[#F8FAFC]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3B82F6]" />
          <span>{downloadNotice}</span>
        </div>
      )}

      <div className="space-y-3">
        {reports.map((report) => (
          <Card
            key={report.id}
            className="hover:border-slate-700 transition-colors"
          >
            <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3B82F6]/15 text-[#3B82F6] border border-[#3B82F6]/25">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm sm:text-base font-semibold text-[#F8FAFC]">
                      {report.name}
                    </span>
                    <Badge variant="primary">
                      {REPORT_TYPE_LABEL[report.reportType]}
                    </Badge>
                    <Badge variant="success">Ready</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8]">
                    <span>{report.projectName}</span>
                    <span>•</span>
                    <span className="font-mono">{report.auditId}</span>
                    <span>•</span>
                    <span>Generated {formatDate(report.generatedAt)}</span>
                    <span>•</span>
                    <span>
                      {report.pageCount} pages ({report.fileSize})
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleOpenPreview(report)}
                >
                  <Eye className="h-3.5 w-3.5" />
                  View PDF
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleMockDownload(report)}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${report.id}`}
                  onClick={() => setDeletingReport(report)}
                  className="hover:text-[#EF4444]"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Generate Report Modal */}
      <Modal
        open={generateOpen}
        onClose={() => setGenerateOpen(false)}
        title="Generate Audit Report"
        description="Compile verified audit results into a structured PDF report."
      >
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Completed Audit Session
            </label>
            <select
              value={selectedAuditId}
              onChange={(e) => setSelectedAuditId(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-700/70 bg-[#080D18]/80 px-3 text-sm text-[#F8FAFC]"
            >
              {(completedAudits.length > 0 ? completedAudits : audits).map(
                (a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} — {a.projectName}
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#94A3B8]">
              Report Edition
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as ReportType)}
              className="h-10 w-full rounded-lg border border-slate-700/70 bg-[#080D18]/80 px-3 text-sm text-[#F8FAFC]"
            >
              <option value="executive">A. Executive Report</option>
              <option value="technical">B. Technical Report</option>
              <option value="complete_enterprise">
                C. Complete Enterprise Report
              </option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setGenerateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Compile Report</Button>
          </div>
        </form>
      </Modal>

      {/* In-Portal PDF Viewer / Structure Preview Modal */}
      <Modal
        open={Boolean(previewReport)}
        onClose={handleClosePreview}
        title={previewReport?.name}
        description={
          previewReport
            ? `${REPORT_TYPE_LABEL[previewReport.reportType]} • ${previewReport.pageCount} Pages • Audit ${previewReport.auditId}`
            : undefined
        }
        className="max-w-4xl"
      >
        {previewReport && (
          <div className="space-y-4">
            {loadingPdf ? (
              <div className="h-[60vh] flex items-center justify-center rounded-xl border border-white/[0.08] bg-[#08090D] text-xs text-[#A1A1AA]">
                Rendering PDF document inside portal...
              </div>
            ) : pdfBlobUrl ? (
              <iframe
                src={pdfBlobUrl}
                title={previewReport.name}
                className="h-[65vh] w-full rounded-xl border border-white/[0.1] bg-white"
              />
            ) : (
              <>
                <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-[#080D18] p-4 text-center">
                  <div>
                    <div className="text-[11px] text-[#94A3B8]">Health Score</div>
                    <div className="mt-1 text-xl font-bold text-[#F8FAFC]">
                      {previewReport.overallScore}/100
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#94A3B8]">Critical</div>
                    <div className="mt-1 text-xl font-bold text-[#EF4444]">
                      {previewReport.criticalCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#94A3B8]">High</div>
                    <div className="mt-1 text-xl font-bold text-[#F59E0B]">
                      {previewReport.highCount}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    20-Section Enterprise PDF Table of Contents
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-[#080D18]/80 p-3 text-xs text-[#94A3B8]">
                    {PDF_REPORT_SECTIONS.map((sec) => (
                      <div key={sec} className="py-0.5">
                        {sec}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={handleClosePreview}>
                Close
              </Button>
              {pdfBlobUrl && (
                <Button
                  variant="outline"
                  onClick={() => window.open(pdfBlobUrl, "_blank")}
                >
                  Open Full Screen
                </Button>
              )}
              <Button onClick={() => handleMockDownload(previewReport)}>
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Report Confirmation Modal */}
      <Modal
        open={Boolean(deletingReport)}
        onClose={() => !deletingBusy && setDeletingReport(null)}
        title="Delete Report from Database?"
        description="Choose whether to permanently remove this PDF report record from your workspace."
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-white/[0.08] bg-[#07090F] p-3.5 text-xs space-y-1">
            <div className="font-mono text-[#06B6D4]">{deletingReport?.id}</div>
            <div className="font-semibold text-[#FAFAFA]">
              {deletingReport?.name}
            </div>
            <div className="text-[#A1A1AA]">
              Audit: {deletingReport?.auditId} • {deletingReport?.projectName}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              disabled={deletingBusy}
              onClick={() => setDeletingReport(null)}
            >
              Keep Report
            </Button>
            <Button
              variant="dangerSolid"
              disabled={deletingBusy}
              onClick={async () => {
                if (!deletingReport) return;
                setDeletingBusy(true);
                try {
                  await deleteReport(deletingReport.id);
                  setDownloadNotice(`Deleted report "${deletingReport.name}" from database.`);
                  setTimeout(() => setDownloadNotice(null), 4000);
                  setDeletingReport(null);
                } finally {
                  setDeletingBusy(false);
                }
              }}
            >
              {deletingBusy ? "Deleting..." : "Delete from Database"}
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}
