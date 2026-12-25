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

## Prototype architecture
- Keep this requirement prototype client-only: rules and state in `src/lib/proto`, flows in `src/components/proto`; real auth, server storage, payments, audio and AI are intentionally absent until the user approves implementation, and the UI must label each as not connected instead of simulating it.
- Persist user state only through `serialize`/`restore` in `src/lib/proto/store.tsx` (localStorage, read in an effect, validated on load); it is device-local, so never describe it as sync.
- Dates are local-calendar `YYYY-MM-DD` strings from `src/lib/proto/dates.ts`; "today" comes from the provider and is passed into rule functions, never hard-coded, so rules stay testable.
- The workbench at `/` embeds a phone-flow simulator; its internal screens are prototype states, not site routes, and there is a single student/parent audience (no roles), so no production navigation is created for them.
