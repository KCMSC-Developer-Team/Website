"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  CATEGORY_LABELS,
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/lib/complaint-config";

type ComplaintRow = {
  id: string;
  referenceId: string;
  subject: string;
  category: keyof typeof CATEGORY_LABELS;
  locationDepartment: string | null;
  incidentAt: string | null;
  status: keyof typeof STATUS_LABELS;
  priority: keyof typeof PRIORITY_LABELS;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  _count: { attachments: number };
};

type Props = {
  complaints: ComplaintRow[];
  summary: {
    total: number;
    new: number;
    underReview: number;
    investigating: number;
    resolved: number;
    dismissed: number;
    urgentHigh: number;
  };
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
  filters: Record<string, string>;
  baseQuery: string;
};

const formatDate = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(value))
    : "Not provided";

export function ComplaintsDashboard({
  complaints,
  summary,
  pagination,
  filters,
  baseQuery,
}: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = useState("status");
  const [bulkValue, setBulkValue] = useState("UNDER_REVIEW");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const allSelected = complaints.length > 0 && complaints.every((complaint) => selected.has(complaint.id));
  const selectedIds = useMemo(() => Array.from(selected), [selected]);
  const activeFilters = Object.entries(filters).filter(
    ([key, value]) =>
      value &&
      key !== "page" &&
      !(key === "sort" && value === "newest"),
  );

  function toggleAll() {
    setSelected((current) => {
      const next = new Set(current);
      if (allSelected) complaints.forEach((complaint) => next.delete(complaint.id));
      else complaints.forEach((complaint) => next.add(complaint.id));
      return next;
    });
  }

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function runBulkAction() {
    if (!selectedIds.length) {
      setMessage("Select at least one complaint.");
      return;
    }
    const label =
      bulkAction === "archive"
        ? bulkValue === "true"
          ? "archive"
          : "restore"
        : `change ${bulkAction} to ${bulkValue.replaceAll("_", " ").toLowerCase()}`;
    if (!window.confirm(`Are you sure you want to ${label} ${selectedIds.length} complaint(s)?`)) return;

    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/complaints/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: bulkAction,
          ids: selectedIds,
          value: bulkAction === "archive" ? bulkValue === "true" : bulkValue,
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Bulk action failed.");
      setSelected(new Set());
      setMessage("The selected complaints were updated.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Bulk action failed.");
    } finally {
      setBusy(false);
    }
  }

  function openReport(mode: "selected" | "filtered") {
    const params = new URLSearchParams(baseQuery);
    params.delete("page");
    if (mode === "selected") {
      if (!selectedIds.length) {
        setMessage("Select at least one complaint.");
        return;
      }
      params.set("ids", selectedIds.join(","));
    }
    window.open(`/admin/complaints/print?${params.toString()}`, "_blank", "noopener,noreferrer");
  }

  function exportCsv() {
    const params = new URLSearchParams(baseQuery);
    params.delete("page");
    if (selectedIds.length) params.set("ids", selectedIds.join(","));
    window.location.href = `/api/admin/complaints/export?${params.toString()}`;
  }

  const pageParams = new URLSearchParams(baseQuery);
  const pageHref = (page: number) => {
    pageParams.set("page", String(page));
    return `/admin/complaints?${pageParams.toString()}`;
  };

  const stats = [
    ["Total Complaints", summary.total],
    ["New", summary.new],
    ["Under Review", summary.underReview],
    ["Investigating", summary.investigating],
    ["Resolved", summary.resolved],
    ["Dismissed", summary.dismissed],
    ["High / Urgent", summary.urgentHigh],
  ] as const;

  return (
    <div className="complaints-admin">
      <header className="admin-page-heading">
        <div>
          <p className="admin-page-kicker">Confidential case management</p>
          <h1>Complaints &amp; Reports</h1>
          <p>Review anonymous submissions, investigate concerns, and maintain an accountable record.</p>
        </div>
        <Link href="/admin/complaints?status=NEW" className="complaints-new-link">
          Review new complaints
        </Link>
      </header>

      <section className="complaints-stats" aria-label="Complaint summary">
        {stats.map(([label, value]) => (
          <div key={label} className={label === "New" ? "is-new" : ""}>
            <span>{label}</span>
            <strong>{value.toLocaleString()}</strong>
          </div>
        ))}
      </section>

      <section className="complaints-filter-panel" aria-labelledby="complaints-filter-heading">
        <div className="complaints-panel-heading">
          <div>
            <h2 id="complaints-filter-heading">Find complaints</h2>
            <p>Filters are applied on the server.</p>
          </div>
          <span>{pagination.total.toLocaleString()} result(s)</span>
        </div>
        {activeFilters.length ? (
          <div className="complaints-active-filters" aria-label="Active filters">
            <strong>Active filters:</strong>
            {activeFilters.map(([key, value]) => (
              <span key={key}>
                {key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase())}: {value}
              </span>
            ))}
          </div>
        ) : null}
        <form method="get" className="complaints-filter-grid">
          <label className="complaints-search">
            Search
            <input
              name="q"
              defaultValue={filters.q || ""}
              placeholder="Reference, subject, description, department or people"
            />
          </label>
          <label>
            Category
            <select name="category" defaultValue={filters.category || ""}>
              <option value="">All categories</option>
              {COMPLAINT_CATEGORIES.map((category) => (
                <option key={category} value={category}>{CATEGORY_LABELS[category]}</option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select name="status" defaultValue={filters.status || ""}>
              <option value="">All statuses</option>
              {COMPLAINT_STATUSES.map((status) => (
                <option key={status} value={status}>{STATUS_LABELS[status]}</option>
              ))}
            </select>
          </label>
          <label>
            Priority
            <select name="priority" defaultValue={filters.priority || ""}>
              <option value="">All priorities</option>
              {COMPLAINT_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>{PRIORITY_LABELS[priority]}</option>
              ))}
            </select>
          </label>
          <label>
            Department / Location
            <input name="department" defaultValue={filters.department || ""} />
          </label>
          <label>
            Submitted from
            <input name="submittedFrom" type="date" defaultValue={filters.submittedFrom || ""} />
          </label>
          <label>
            Submitted to
            <input name="submittedTo" type="date" defaultValue={filters.submittedTo || ""} />
          </label>
          <label>
            Incident from
            <input name="incidentFrom" type="date" defaultValue={filters.incidentFrom || ""} />
          </label>
          <label>
            Incident to
            <input name="incidentTo" type="date" defaultValue={filters.incidentTo || ""} />
          </label>
          <label>
            Attachments
            <select name="attachments" defaultValue={filters.attachments || ""}>
              <option value="">Any attachment status</option>
              <option value="with">With attachments</option>
              <option value="without">Without attachments</option>
            </select>
          </label>
          <label>
            Sort
            <select name="sort" defaultValue={filters.sort || "newest"}>
              <option value="newest">Newest submissions</option>
              <option value="oldest">Oldest submissions</option>
              <option value="incidentNewest">Newest incident dates</option>
              <option value="incidentOldest">Oldest incident dates</option>
              <option value="updated">Recently updated</option>
              <option value="categoryAsc">Category A–Z</option>
              <option value="categoryDesc">Category Z–A</option>
              <option value="status">Status</option>
              <option value="priority">Priority: Urgent first</option>
            </select>
          </label>
          <label className="complaints-checkbox-filter">
            <input
              name="includeArchived"
              type="checkbox"
              value="true"
              defaultChecked={filters.includeArchived === "true"}
            />
            Include archived
          </label>
          <div className="complaints-filter-actions">
            <button type="submit">Apply filters</button>
            <Link href="/admin/complaints">Clear all filters</Link>
          </div>
        </form>
      </section>

      <section className="complaints-table-panel">
        <div className="complaints-bulk-bar">
          <div>
            <strong>{selectedIds.length} selected</strong>
            <span>Actions apply to the selected records only.</span>
          </div>
          <div className="complaints-bulk-controls">
            <select value={bulkAction} onChange={(event) => {
              const action = event.target.value;
              setBulkAction(action);
              setBulkValue(action === "status" ? "UNDER_REVIEW" : action === "priority" ? "HIGH" : "true");
            }}>
              <option value="status">Change status</option>
              <option value="priority">Change priority</option>
              <option value="archive">Archive / restore</option>
            </select>
            {bulkAction === "status" ? (
              <select value={bulkValue} onChange={(event) => setBulkValue(event.target.value)}>
                {COMPLAINT_STATUSES.map((status) => (
                  <option key={status} value={status}>{STATUS_LABELS[status]}</option>
                ))}
              </select>
            ) : bulkAction === "priority" ? (
              <select value={bulkValue} onChange={(event) => setBulkValue(event.target.value)}>
                {COMPLAINT_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>{PRIORITY_LABELS[priority]}</option>
                ))}
              </select>
            ) : (
              <select value={bulkValue} onChange={(event) => setBulkValue(event.target.value)}>
                <option value="true">Archive</option>
                <option value="false">Restore</option>
              </select>
            )}
            <button type="button" disabled={busy} onClick={runBulkAction}>Apply</button>
            <button type="button" onClick={() => openReport("selected")}>Print selected</button>
            <button type="button" onClick={exportCsv}>Export CSV</button>
          </div>
        </div>
        {message ? <p className="complaints-message" role="status">{message}</p> : null}

        <div className="complaints-table-wrap">
          <table>
            <thead>
              <tr>
                <th>
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} aria-label="Select all visible complaints" />
                </th>
                <th>Reference ID</th>
                <th>Subject</th>
                <th>Category</th>
                <th>Department / Location</th>
                <th>Submitted</th>
                <th>Incident date</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((complaint) => (
                <tr key={complaint.id} className={complaint.status === "NEW" ? "is-new" : ""}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selected.has(complaint.id)}
                      onChange={() => toggle(complaint.id)}
                      aria-label={`Select ${complaint.referenceId}`}
                    />
                  </td>
                  <td><span className="complaints-reference">{complaint.referenceId}</span></td>
                  <td>
                    <Link href={`/admin/complaints/${complaint.id}`} className="complaints-subject">
                      {complaint.subject}
                    </Link>
                    {complaint._count.attachments ? (
                      <small>{complaint._count.attachments} attachment(s)</small>
                    ) : null}
                  </td>
                  <td>{CATEGORY_LABELS[complaint.category]}</td>
                  <td>{complaint.locationDepartment || "Not provided"}</td>
                  <td>{formatDate(complaint.createdAt)}</td>
                  <td>{formatDate(complaint.incidentAt)}</td>
                  <td><span className={`complaints-pill priority-${complaint.priority.toLowerCase()}`}>{PRIORITY_LABELS[complaint.priority]}</span></td>
                  <td><span className={`complaints-pill status-${complaint.status.toLowerCase()}`}>{STATUS_LABELS[complaint.status]}</span></td>
                  <td>
                    <Link href={`/admin/complaints/${complaint.id}`}>View details</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!complaints.length ? (
            <p className="complaints-empty">No complaints match the selected filters.</p>
          ) : null}
        </div>

        <div className="complaints-pagination">
          <p>
            Showing {pagination.total ? (pagination.page - 1) * pagination.pageSize + 1 : 0}–
            {Math.min(pagination.page * pagination.pageSize, pagination.total)} of {pagination.total}
          </p>
          <div>
            <button type="button" onClick={() => openReport("filtered")}>Print all matching</button>
            {pagination.page > 1 ? <Link href={pageHref(pagination.page - 1)}>Previous</Link> : null}
            <span>Page {pagination.page} of {pagination.totalPages}</span>
            {pagination.page < pagination.totalPages ? <Link href={pageHref(pagination.page + 1)}>Next</Link> : null}
          </div>
        </div>
      </section>
    </div>
  );
}
