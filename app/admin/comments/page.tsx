import type { Metadata } from "next";
import { AdminCommentsContent } from "./admin-comments-content";

export const metadata: Metadata = { title: "Comments" };

export default function AdminCommentsPage() {
  return <AdminCommentsContent />;
}
