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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project architecture
- Keep shared navigation, footer, presentation sections and demo dialogs in the browser-safe site module; leaf routes compose them and own their page metadata to keep navigation and styling consistent.
- Booking uses a shared browser-safe WhatsApp URL helper, including the selected service and fictional-reservation context; use recipient-free sharing until an authorized number is supplied, never the fictional display phone.
- Use asset JSON pointers for generated photos and global semantic CSS tokens for the visual system to keep media portable and styling consistent.
- Appointment demos keep bookings, cancellation history, availability and simulated notifications in one isolated memory-only workspace with fixed fictional identities; exiting unmounts it so no demo data reaches real data, network or storage.
- Share the service catalog between the site and demo booking, and use interval overlap checks for availability so displayed prices stay consistent and appointments cannot overlap.
- The demo owner dashboard derives metrics and filtered views from existing bookings; timestamped cancellation notifications and read state belong to the parent demo workspace so tab changes preserve them without storage or network.
- Accounts use a single root session provider and authenticated server functions; profile fields never carry roles, and shop-scoped roles and RLS enforce customer/owner/barber isolation.
- Booking and cancellation run in transactional database functions with row locks and unique active-slot constraints; cancellation preserves history and frees capacity without waiting on external notifications.
- Owner notification settings are private shop-scoped rows; unconnected WhatsApp attempts remain explicitly not configured, never sent or delivered.
