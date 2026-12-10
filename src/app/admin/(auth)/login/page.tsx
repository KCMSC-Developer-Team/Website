import { adminPageMetadata } from "@/lib/seo";
import { LoginForm } from "./LoginForm";

export const metadata = adminPageMetadata("Administrator Login | KCMSC Admin", "Sign in to the KCMSC administration panel.");

export default function AdminLoginPage() {
  return <LoginForm />;
}
