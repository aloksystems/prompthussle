import type { Metadata } from "next";
import { MyPromptsContent } from "@/app/my-prompts/my-prompts-content";

export const metadata: Metadata = { title: "My Prompts" };

export default function MyPromptsPage() {
  return <MyPromptsContent />;
}
