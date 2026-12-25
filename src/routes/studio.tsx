import { createFileRoute } from "@tanstack/react-router";
import { StudioApp } from "@/components/studio/studio-app";

type StudioSearch = { q: string };

export const Route = createFileRoute("/studio")({
  validateSearch: (search: Record<string, unknown>): StudioSearch => ({
    q: typeof search.q === "string" ? search.q.slice(0, 500) : "",
  }),
  head: () => ({
    meta: [{ title: "Studio — BLACK ØRBIT" }],
  }),
  component: StudioApp,
});
