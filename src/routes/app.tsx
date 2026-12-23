import { createFileRoute } from "@tanstack/react-router";

// ChatDock in the root layout keeps the conversation mounted when switching between games and /app.
export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "Chú Tễu AI — hỏi đáp trò chơi và luật chơi" },
      {
        name: "description",
        content: "Hỏi chú Tễu về trò chơi dân gian và luật chơi, không cần đăng nhập.",
      },
      { property: "og:title", content: "Chú Tễu AI — hỏi đáp trò chơi và luật chơi" },
      {
        property: "og:description",
        content: "Hỏi chú Tễu về trò chơi dân gian và luật chơi, không cần đăng nhập.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
