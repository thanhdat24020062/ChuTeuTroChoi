import { createFileRoute } from "@tanstack/react-router";
import { boardSearch } from "@/lib/folk-games";
import { YardGame } from "@/components/YardGame";

export const Route = createFileRoute("/nem-con")({
  validateSearch: boardSearch,
  head: () => ({ meta: [{ title: "Ném còn — Chú Tễu AI" }] }),
  component: Page,
});
function Page() {
  const { mode } = Route.useSearch();
  return <YardGame id="nem-con" key={mode ?? "guide"} mode={mode} />;
}
