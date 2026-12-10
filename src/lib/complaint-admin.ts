import type { Prisma } from "@prisma/client";
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
} from "@/lib/complaint-config";

export type ComplaintListQuery = {
  page: number;
  pageSize: number;
  sort: string;
  where: Prisma.ComplaintWhereInput;
};

function enumValue<T extends readonly string[]>(
  value: string | null,
  values: T,
): T[number] | undefined {
  return values.includes(value as T[number]) ? (value as T[number]) : undefined;
}

function dateValue(value: string | null): Date | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function parseComplaintListQuery(searchParams: URLSearchParams): ComplaintListQuery {
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
  const pageSize = Math.min(
    100,
    Math.max(10, Number.parseInt(searchParams.get("pageSize") || "25", 10) || 25),
  );
  const category = enumValue(searchParams.get("category"), COMPLAINT_CATEGORIES);
  const status = enumValue(searchParams.get("status"), COMPLAINT_STATUSES);
  const priority = enumValue(searchParams.get("priority"), COMPLAINT_PRIORITIES);
  const submittedFrom = dateValue(searchParams.get("submittedFrom"));
  const submittedTo = dateValue(searchParams.get("submittedTo"));
  const incidentFrom = dateValue(searchParams.get("incidentFrom"));
  const incidentTo = dateValue(searchParams.get("incidentTo"));
  const department = searchParams.get("department")?.trim();
  const search = searchParams.get("q")?.trim();
  const attachment = searchParams.get("attachments");
  const includeArchived = searchParams.get("includeArchived") === "true";

  const where: Prisma.ComplaintWhereInput = {};
  if (!includeArchived) where.isArchived = false;
  if (category) where.category = category;
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (department) {
    where.locationDepartment = { contains: department, mode: "insensitive" };
  }
  if (submittedFrom || submittedTo) {
    where.createdAt = {
      ...(submittedFrom ? { gte: submittedFrom } : {}),
      ...(submittedTo ? { lte: new Date(submittedTo.getTime() + 86_400_000 - 1) } : {}),
    };
  }
  if (incidentFrom || incidentTo) {
    where.incidentAt = {
      ...(incidentFrom ? { gte: incidentFrom } : {}),
      ...(incidentTo ? { lte: new Date(incidentTo.getTime() + 86_400_000 - 1) } : {}),
    };
  }
  if (attachment === "with") where.attachments = { some: {} };
  if (attachment === "without") where.attachments = { none: {} };
  if (search) {
    where.OR = [
      { referenceId: { contains: search, mode: "insensitive" } },
      { subject: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { locationDepartment: { contains: search, mode: "insensitive" } },
      { involvedPeople: { contains: search, mode: "insensitive" } },
    ];
  }

  return {
    page,
    pageSize,
    sort: searchParams.get("sort") || "newest",
    where,
  };
}

export function complaintOrderBy(sort: string): Prisma.ComplaintOrderByWithRelationInput {
  switch (sort) {
    case "oldest":
      return { createdAt: "asc" };
    case "incidentNewest":
      return { incidentAt: "desc" };
    case "incidentOldest":
      return { incidentAt: "asc" };
    case "updated":
      return { updatedAt: "desc" };
    case "categoryAsc":
      return { category: "asc" };
    case "categoryDesc":
      return { category: "desc" };
    case "status":
      return { status: "asc" };
    case "priority":
      return { priority: "desc" };
    default:
      return { createdAt: "desc" };
  }
}

export function complaintSelectForList() {
  return {
    id: true,
    referenceId: true,
    subject: true,
    category: true,
    locationDepartment: true,
    incidentAt: true,
    status: true,
    priority: true,
    isArchived: true,
    createdAt: true,
    updatedAt: true,
    _count: { select: { attachments: true } },
  } satisfies Prisma.ComplaintSelect;
}
