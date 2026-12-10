import { adminPageMetadata } from "@/lib/seo";
import { CareerForm } from "../CareerForm";
import { createCareerAction } from "../actions";

export const metadata = adminPageMetadata("New Vacancy | KCMSC Admin", "Create a career vacancy.");

export default function NewCareerPage() {
  return (
    <div>
      <h1 className="font-heading text-2xl text-ink">New Vacancy</h1>
      <div className="mt-6">
        <CareerForm action={createCareerAction} />
      </div>
    </div>
  );
}
