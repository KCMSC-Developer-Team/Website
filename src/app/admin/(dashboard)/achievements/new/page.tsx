import { adminPageMetadata } from "@/lib/seo";
import { AchievementForm } from "../AchievementForm";
import { createAchievementAction } from "../actions";

export const metadata = adminPageMetadata("New Achievement | KCMSC Admin", "Create a new achievement record.");

export default function NewAchievementPage() {
  return (
    <div>
      <h1 className="font-heading text-2xl text-ink">New Achievement</h1>
      <div className="mt-6">
        <AchievementForm action={createAchievementAction} />
      </div>
    </div>
  );
}
