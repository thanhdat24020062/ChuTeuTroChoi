import { createFileRoute } from "@tanstack/react-router";
import { boardSearch } from "@/lib/folk-games";
import { YardGame } from "@/components/YardGame";

export const Route = createFileRoute("/nhay-lo-co")({
  validateSearch: boardSearch,
  head: () => ({ meta: [{ title: "Nhảy lò cò — Chú Tễu AI" }] }),
  component: Page,
});
function Page() {
  const { mode } = Route.useSearch();
  return <YardGame id="nhay-lo-co" key={mode ?? "guide"} mode={mode} />;
}
