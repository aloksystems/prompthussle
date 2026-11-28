import { PromptListing } from "@/components/prompt-listing";

export const revalidate = 60;

export default function ExplorePage({ searchParams }: { searchParams: { sort?: string } }) {
  return <PromptListing sort={searchParams.sort ?? "trending"} />;
}
