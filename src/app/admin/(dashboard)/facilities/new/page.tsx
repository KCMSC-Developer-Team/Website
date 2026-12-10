import { adminPageMetadata } from "@/lib/seo";
import { FacilityForm } from "../FacilityForm";
import { createFacilityAction } from "../actions";

export const metadata = adminPageMetadata("New Facility | KCMSC Admin", "Create a facility record.");

export default function NewFacilityPage() {
  return (
    <div>
      <h1 className="font-heading text-2xl text-ink">New Facility</h1>
      <div className="mt-6">
        <FacilityForm action={createFacilityAction} />
      </div>
    </div>
  );
}
