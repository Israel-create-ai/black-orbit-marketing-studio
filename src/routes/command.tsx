import { createFileRoute } from "@tanstack/react-router";
import { CommandCentre } from "@/components/command/command-centre";

export const Route = createFileRoute("/command")({
  head: () => ({
    meta: [{ title: "Command — BLACK ØRBIT" }],
  }),
  component: CommandCentre,
});
