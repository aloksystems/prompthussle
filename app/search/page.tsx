import { PromptListing } from "@/components/prompt-listing";

type SearchParams = { q?: string; sort?: string; subject?: string; style?: string; tool?: string; page?: string };

export default function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  return <PromptListing searchParams={searchParams} title="Search results" basePath="/search" />;
}
