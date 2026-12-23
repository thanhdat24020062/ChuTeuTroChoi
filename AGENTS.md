<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Assistant answers stream from the `/api/chat` server route, which verifies the caller's bearer token itself. Private reads and every write go through a `createServerFn` wrapped in `requireSupabaseAuth`; data anyone may read goes through a `createServerFn` using the publishable-key client in `src/lib/*.server.ts` behind an anon SELECT policy. Why: streaming needs a raw HTTP response, a route guard never protects an endpoint from direct calls, and games must load without sign-in.
- Editing rights are a role in `public.user_roles`, checked with `has_role` both in RLS and in each admin server function. Why: page guards alone do not protect data.
- Game rules live as pure functions in `src/lib` (no React), returning a list of steps the page animates. Why: rules stay testable and the animation speed stays a UI concern.
- Illustrations are inline SVG components in `src/components/folk-art.tsx` coloured only by design tokens, and interaction sounds are synthesised in `src/lib/sound.ts`. Why: one drawing hand across the app, no image or audio files to load on slow phones.

## Continuing Chú Tễu work

- Compare each new brief with the current implementation and `docs/TEU-NEXT.md`. Extend working features and preserve the existing interactions, game modes, links, and artwork. Adapt outdated assumptions in a brief to the current project. Follow any explicit new direction from the user.
- After each verified application change, update the existing public Sites demo at https://chu-teu-san-dinh-tuoi-tho.workspace-206903.chatgpt.site unless the user requests otherwise. Follow the Sites skill and the demo notes in `docs/TEU-NEXT.md`. Preserve demo-specific behavior, do not expose secrets, and report the actual deployment result. Demo publication does not require a GitHub push.
