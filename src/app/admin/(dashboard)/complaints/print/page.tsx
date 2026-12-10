import { adminPageMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import {
  complaintOrderBy,
  parseComplaintListQuery,
} from "@/lib/complaint-admin";
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/lib/complaint-config";
import { PrintReportControls } from "./PrintReportControls";

export const metadata = adminPageMetadata("Complaint Print Report | KCMSC Admin", "Print complaint reports.");

export const dynamic = "force-dynamic";

const formatDate = (value: Date | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "long" }).format(value)
    : "Not provided";

export default async function ComplaintPrintPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const rawParams = await searchParams;
  const params = new URLSearchParams();
  Object.entries(rawParams).forEach(([key, value]) => {
    if (typeof value === "string") params.set(key, value);
  });
  const query = parseComplaintListQuery(params);
  const selectedIds = params.get("ids")?.split(",").filter(Boolean) ?? [];
  if (selectedIds.length) query.where = { ...query.where, id: { in: selectedIds } };
  const includeNotes = params.get("includeNotes") === "true";

  const complaints = await prisma.complaint.findMany({
    where: query.where,
    orderBy: complaintOrderBy(query.sort),
    take: 10000,
    include: {
      attachments: { orderBy: { createdAt: "asc" } },
      notes: {
        orderBy: { createdAt: "asc" },
        include: { author: { select: { name: true } } },
      },
    },
  });

  return (
    <div className="complaint-print-page">
      <PrintReportControls includeNotes={includeNotes} />
      <article className="complaint-print-document">
        <header className="complaint-print-header">
          <img src="/kcmsc/kcmsc-logo.png" alt="K C Model School &amp; College logo" />
          <div>
            <p>K C Model School &amp; College</p>
            <h1>Anonymous Complaint Report</h1>
            <span>{complaints.length} complaint(s) · Generated {new Date().toLocaleDateString("en-GB")}</span>
          </div>
        </header>

        {complaints.length ? complaints.map((complaint, index) => (
          <section className="complaint-print-record" key={complaint.id}>
            <header>
              <div>
                <span>Complaint {index + 1}</span>
                <h2>{complaint.referenceId}</h2>
              </div>
              <div>
                <strong>{STATUS_LABELS[complaint.status]}</strong>
                <span>{PRIORITY_LABELS[complaint.priority]} priority</span>
              </div>
            </header>
            <dl>
              <div><dt>Category</dt><dd>{CATEGORY_LABELS[complaint.category]}</dd></div>
              <div><dt>Subject</dt><dd>{complaint.subject}</dd></div>
              <div className="complaint-print-wide"><dt>Detailed description</dt><dd>{complaint.description}</dd></div>
              <div><dt>Location / Department</dt><dd>{complaint.locationDepartment || "Not provided"}</dd></div>
              <div><dt>Incident date</dt><dd>{formatDate(complaint.incidentAt)}</dd></div>
              <div className="complaint-print-wide"><dt>Relevant people / positions</dt><dd>{complaint.involvedPeople || "Not provided"}</dd></div>
              <div className="complaint-print-wide"><dt>Additional information</dt><dd>{complaint.additionalInfo || "Not provided"}</dd></div>
              <div><dt>Submission date</dt><dd>{formatDate(complaint.createdAt)}</dd></div>
              <div><dt>Supporting documents</dt><dd>{complaint.attachments.length ? complaint.attachments.map((attachment) => attachment.originalName).join(", ") : "None"}</dd></div>
            </dl>
            {includeNotes ? (
              <div className="complaint-print-notes">
                <h3>Administrative Notes</h3>
                {includeNotes && complaint.notes.length ? (
                  <ol>
                    {complaint.notes.map((note) => (
                      <li key={note.id}>
                        <p>{note.body}</p>
                        <small>{note.author.name} · {formatDate(note.createdAt)}</small>
                      </li>
                    ))}
                  </ol>
                ) : <p>{includeNotes ? "No administrative notes." : "Administrative notes are not included."}</p>}
              </div>
            ) : null}
          </section>
        )) : (
          <p className="complaint-print-empty">No complaints matched the selected report criteria.</p>
        )}
      </article>
    </div>
  );
}
