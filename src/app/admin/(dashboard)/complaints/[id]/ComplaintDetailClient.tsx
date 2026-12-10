"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CATEGORY_LABELS,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/lib/complaint-config";

type Complaint = {
  id: string;
  referenceId: string;
  category: keyof typeof CATEGORY_LABELS;
  subject: string;
  description: string;
  locationDepartment: string | null;
  incidentAt: string | null;
  involvedPeople: string | null;
  additionalInfo: string | null;
  status: keyof typeof STATUS_LABELS;
  priority: keyof typeof PRIORITY_LABELS;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  attachments: Array<{
    id: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: string;
  }>;
  notes: Array<{
    id: string;
    body: string;
    createdAt: string;
    author: { id: string; name: string; email: string };
  }>;
  activities: Array<{
    id: string;
    type: string;
    details: unknown;
    createdAt: string;
    actor: { id: string; name: string; email: string };
  }>;
};

const formatDate = (value: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(value))
    : "Not provided";

function activityDescription(type: string, details: unknown) {
  const value = details as Record<string, string | boolean> | null;
  if (type === "STATUS_CHANGED") return `Status changed from ${value?.from} to ${value?.to}.`;
  if (type === "PRIORITY_CHANGED") return `Priority changed from ${value?.from} to ${value?.to}.`;
  if (type === "NOTE_ADDED") return "An administrative note was added.";
  if (type === "ARCHIVED") return "Complaint archived.";
  if (type === "RESTORED") return "Complaint restored.";
  if (type === "RESOLUTION_UPDATED") return "Resolution information was updated.";
  return "Complaint updated.";
}

export function ComplaintDetailClient({ complaint }: { complaint: Complaint }) {
  const router = useRouter();
  const [status, setStatus] = useState(complaint.status);
  const [priority, setPriority] = useState(complaint.priority);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function saveChanges() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/complaints/${complaint.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority,
          isArchived: complaint.isArchived,
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to save changes.");
      setMessage("Changes saved.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save changes.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleArchive() {
    if (!window.confirm(complaint.isArchived ? "Restore this complaint?" : "Archive this complaint?")) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/complaints/${complaint.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: !complaint.isArchived }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to archive the complaint.");
      setMessage(complaint.isArchived ? "Complaint restored." : "Complaint archived.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to update the complaint.");
    } finally {
      setBusy(false);
    }
  }

  async function addNote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/complaints/${complaint.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: note }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Unable to add the note.");
      setNote("");
      setMessage("Administrative note added.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to add the note.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="complaint-detail">
      <header className="admin-page-heading complaint-detail-heading">
        <div>
          <p className="admin-page-kicker">Anonymous complaint</p>
          <h1>{complaint.subject}</h1>
          <p>{complaint.referenceId} · Submitted {formatDate(complaint.createdAt)}</p>
        </div>
        <div className="complaint-detail-actions">
          <Link href="/admin/complaints">Back to complaints</Link>
          <a href={`/admin/complaints/print?ids=${complaint.id}&includeNotes=true`} target="_blank" rel="noreferrer">
            Print report
          </a>
        </div>
      </header>

      {complaint.isArchived ? (
        <p className="complaint-archived-banner">This complaint is archived. It remains available for review and audit.</p>
      ) : null}

      <div className="complaint-detail-grid">
        <main className="complaint-detail-main">
          <section className="complaint-detail-panel">
            <h2>Submitted complaint</h2>
            <dl>
              <div><dt>Reference ID</dt><dd>{complaint.referenceId}</dd></div>
              <div><dt>Category</dt><dd>{CATEGORY_LABELS[complaint.category]}</dd></div>
              <div><dt>Subject</dt><dd>{complaint.subject}</dd></div>
              <div className="complaint-detail-full"><dt>Detailed description</dt><dd>{complaint.description}</dd></div>
              <div><dt>Location / Department</dt><dd>{complaint.locationDepartment || "Not provided"}</dd></div>
              <div><dt>Incident date</dt><dd>{formatDate(complaint.incidentAt)}</dd></div>
              <div className="complaint-detail-full"><dt>Relevant people / positions</dt><dd>{complaint.involvedPeople || "Not provided"}</dd></div>
              <div className="complaint-detail-full"><dt>Additional information</dt><dd>{complaint.additionalInfo || "Not provided"}</dd></div>
            </dl>
          </section>

          <section className="complaint-detail-panel">
            <div className="complaints-panel-heading">
              <div><h2>Supporting documents</h2><p>Private files are available only to authorized administrators.</p></div>
              <span>{complaint.attachments.length} file(s)</span>
            </div>
            {complaint.attachments.length ? (
              <ul className="complaint-attachments">
                {complaint.attachments.map((attachment) => (
                  <li key={attachment.id}>
                    <a
                      href={`/api/admin/complaints/${complaint.id}/attachments/${attachment.id}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {attachment.originalName}
                    </a>
                    <span>{attachment.mimeType} · {(attachment.sizeBytes / 1024 / 1024).toFixed(2)} MB</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="complaint-empty-state">No supporting documents were submitted.</p>
            )}
          </section>

          <section className="complaint-detail-panel">
            <div className="complaints-panel-heading">
              <div><h2>Administrative notes</h2><p>Internal notes are never publicly accessible.</p></div>
              <span>{complaint.notes.length} note(s)</span>
            </div>
            <form onSubmit={addNote} className="complaint-note-form">
              <label>
                Add an internal note
                <textarea value={note} onChange={(event) => setNote(event.target.value)} minLength={2} maxLength={5000} rows={4} required />
              </label>
              <button type="submit" disabled={busy}>Add note</button>
            </form>
            {complaint.notes.length ? (
              <ul className="complaint-notes">
                {complaint.notes.map((item) => (
                  <li key={item.id}>
                    <p>{item.body}</p>
                    <small>{item.author.name} · {formatDate(item.createdAt)}</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="complaint-empty-state">No administrative notes have been added.</p>
            )}
          </section>

          <section className="complaint-detail-panel">
            <div className="complaints-panel-heading">
              <div><h2>Activity history</h2><p>Administrative actions are recorded with the responsible administrator.</p></div>
              <span>{complaint.activities.length} event(s)</span>
            </div>
            {complaint.activities.length ? (
              <ol className="complaint-activity">
                {complaint.activities.map((activity) => (
                  <li key={activity.id}>
                    <div>
                      <strong>{activityDescription(activity.type, activity.details)}</strong>
                      <small>{activity.actor.name} · {formatDate(activity.createdAt)}</small>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="complaint-empty-state">No administrative activity has been recorded.</p>
            )}
          </section>
        </main>

        <aside className="complaint-detail-sidebar">
          <section className="complaint-detail-panel">
            <h2>Case management</h2>
            <label>
              Status
              <select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
                {COMPLAINT_STATUSES.map((item) => (
                  <option key={item} value={item}>{STATUS_LABELS[item]}</option>
                ))}
              </select>
            </label>
            <label>
              Priority
              <select value={priority} onChange={(event) => setPriority(event.target.value as typeof priority)}>
                {COMPLAINT_PRIORITIES.map((item) => (
                  <option key={item} value={item}>{PRIORITY_LABELS[item]}</option>
                ))}
              </select>
            </label>
            <button type="button" onClick={saveChanges} disabled={busy}>Save changes</button>
            <button type="button" onClick={toggleArchive} disabled={busy} className="complaint-secondary-button">
              {complaint.isArchived ? "Restore complaint" : "Archive complaint"}
            </button>
            {message ? <p className="complaints-message" role="status">{message}</p> : null}
          </section>
          <section className="complaint-detail-panel complaint-case-facts">
            <h2>Case facts</h2>
            <dl>
              <div><dt>Current status</dt><dd>{STATUS_LABELS[complaint.status]}</dd></div>
              <div><dt>Current priority</dt><dd>{PRIORITY_LABELS[complaint.priority]}</dd></div>
              <div><dt>Submitted</dt><dd>{formatDate(complaint.createdAt)}</dd></div>
              <div><dt>Last updated</dt><dd>{formatDate(complaint.updatedAt)}</dd></div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
