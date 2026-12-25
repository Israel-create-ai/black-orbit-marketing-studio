import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/orbit/home-page";

export const Route = createFileRoute("/")({
  component: HomePage,
});
