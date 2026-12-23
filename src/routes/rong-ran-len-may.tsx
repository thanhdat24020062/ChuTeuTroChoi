import { createFileRoute } from "@tanstack/react-router";
import { boardSearch } from "@/lib/folk-games";
import { YardGame } from "@/components/YardGame";

export const Route = createFileRoute("/rong-ran-len-may")({
  validateSearch: boardSearch,
  head: () => ({ meta: [{ title: "Rồng rắn lên mây — Chú Tễu AI" }] }),
  component: Page,
});
function Page() {
  const { mode } = Route.useSearch();
  return <YardGame id="rong-ran-len-may" key={mode ?? "guide"} mode={mode} />;
}
