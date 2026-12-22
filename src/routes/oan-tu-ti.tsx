import { createFileRoute } from "@tanstack/react-router";
import { GameIntro } from "@/components/GameIntro";
import { HandGame } from "@/components/HandGame";
import { boardSearch } from "@/lib/folk-games";

export const Route = createFileRoute("/oan-tu-ti")({
  validateSearch: boardSearch,
  head: () => ({ meta: [{ title: "Oẳn tù tì — Chú Tễu AI" }] }),
  component: Page,
});
function Page() {
  const { mode } = Route.useSearch();
  return mode ? <HandGame key={mode} id="oan-tu-ti" mode={mode} /> : <GameIntro id="oan-tu-ti" />;
}
