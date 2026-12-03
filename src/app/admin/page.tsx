import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { AdminDashboard } from "@/components/admin-dashboard";
import { SiteHeader } from "@/components/site-header";
import { getAdminSession } from "@/lib/admin-auth";
import { isGithubConfigured } from "@/lib/github";

export const metadata: Metadata = {
  title: "Studio | PromptHussle",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!isGithubConfigured()) {
    return <>
      <SiteHeader />
      <main className="admin-setup">
        <p className="eyebrow"><span className="eyebrow-line" /> STUDIO SETUP</p>
        <h1>Connect your <em>studio.</em></h1>
        <p>Add your GitHub details to <code>.env.local</code> (or Vercel environment variables):</p>
        <ul className="admin-setup-list">
          <li><code>GITHUB_TOKEN</code> — a personal access token with <strong>repo</strong> scope</li>
          <li><code>GITHUB_OWNER</code> / <code>GITHUB_REPO</code></li>
          <li><code>ADMIN_PASSWORD</code> + <code>ADMIN_SESSION_SECRET</code></li>
        </ul>
        <p>Then commit the seed files in <code>data/</code> and <code>public/images/</code> to your repo.</p>
        <Link className="button-primary" href="/">Back to the library</Link>
      </main>
    </>;
  }
  if (!(await getAdminSession())) redirect("/admin/login");
  return <><SiteHeader /><AdminDashboard name="Admin" /></>;
}
