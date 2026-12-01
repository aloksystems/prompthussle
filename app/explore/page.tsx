import { PromptListing } from "@/components/prompt-listing";

export const revalidate = 60;

type SearchParams = { q?: string; sort?: string; subject?: string; style?: string; tool?: string; page?: string };

export default function ExplorePage({ searchParams }: { searchParams: SearchParams }) {
  return <PromptListing searchParams={searchParams} title="Explore prompts" />;
}
