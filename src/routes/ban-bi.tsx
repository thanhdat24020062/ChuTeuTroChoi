import { createFileRoute } from "@tanstack/react-router";
import { boardSearch } from "@/lib/folk-games";
import { YardGame } from "@/components/YardGame";

export const Route = createFileRoute("/ban-bi")({
  validateSearch: boardSearch,
  head: () => ({ meta: [{ title: "Bắn bi — Chú Tễu AI" }] }),
  component: Page,
});
function Page() {
  const { mode } = Route.useSearch();
  return <YardGame id="ban-bi" key={mode ?? "guide"} mode={mode} />;
}
