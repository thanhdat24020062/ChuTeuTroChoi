import { createFileRoute } from "@tanstack/react-router";
import { GameIntro } from "@/components/GameIntro";
import { HandGame } from "@/components/HandGame";
import { boardSearch } from "@/lib/folk-games";

export const Route = createFileRoute("/tap-tam-vong")({
  validateSearch: boardSearch,
  head: () => ({ meta: [{ title: "Tập tầm vông — Chú Tễu AI" }] }),
  component: Page,
});
function Page() {
  const { mode } = Route.useSearch();
  return mode ? (
    <HandGame key={mode} id="tap-tam-vong" mode={mode} />
  ) : (
    <GameIntro id="tap-tam-vong" />
  );
}
