import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { AdminLoginForm } from "@/components/admin-login-form";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Studio sign in | PromptHussle",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <>
      <SiteHeader />
      <main className="admin-login-page">
        <div className="admin-login-card">
          <p className="eyebrow"><span className="eyebrow-line" /> PROMPTHUSSLE STUDIO</p>
          <h1>Good to see <em>you.</em></h1>
          <p className="admin-login-intro">Sign in with your studio account to manage the prompt library.</p>
          <AdminLoginForm />
          <Link className="admin-back-link" href="/">← Back to the library</Link>
        </div>
      </main>
    </>
  );
}
