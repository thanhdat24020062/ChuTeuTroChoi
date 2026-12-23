import { createFileRoute } from "@tanstack/react-router";
import { boardSearch } from "@/lib/folk-games";
import { YardGame } from "@/components/YardGame";

export const Route = createFileRoute("/danh-quay")({
  validateSearch: boardSearch,
  head: () => ({ meta: [{ title: "Đánh quay — Chú Tễu AI" }] }),
  component: Page,
});
function Page() {
  const { mode } = Route.useSearch();
  return <YardGame id="danh-quay" key={mode ?? "guide"} mode={mode} />;
}
