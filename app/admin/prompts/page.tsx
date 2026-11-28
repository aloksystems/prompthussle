import type { Metadata } from "next";
import { AdminPromptsContent } from "@/app/admin/prompts/admin-prompts-content";

export const metadata: Metadata = { title: "Prompt moderation" };

export default function AdminPromptsPage() {
  return <AdminPromptsContent />;
}
