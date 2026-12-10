import { adminPageMetadata } from "@/lib/seo";
import { ClubForm } from "../ClubForm";
import { createClubAction } from "../actions";

export const metadata = adminPageMetadata("New Club | KCMSC Admin", "Create a club record.");

export default function NewClubPage() {
  return (
    <div>
      <h1 className="font-heading text-2xl text-ink">New Club</h1>
      <div className="mt-6">
        <ClubForm action={createClubAction} />
      </div>
    </div>
  );
}
