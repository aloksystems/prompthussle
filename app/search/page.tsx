import { PromptListing } from "@/components/prompt-listing";

export default function SearchPage({ searchParams }: { searchParams: { q?: string; sort?: string } }) {
  return <PromptListing query={searchParams.q?.trim()} sort={searchParams.sort ?? "newest"} title="Search results" />;
}
