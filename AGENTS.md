Order dashboards use restaurant-scoped Realtime for immediate updates and a 15-second query reconciliation while open, because network interruptions can silently lose events.

On iPhone/iPad the iFood widget's full-screen transparent iframe (restaurant dashboard) steals scroll gestures from every nested scroll container, so only page scroll works: in-page mobile layouts must grow with the page (no fixed heights or inner `overflow-*` below `md:`, cards instead of horizontal tables), while dialogs, sheets and popovers rely on the `html.ios` rule in `src/index.css` that hides the widget while they are open.

PDV sales must be created through the `create_pdv_order` database function, which saves the order, items and options in one transaction and is idempotent by request id; never split them into separate client writes, because that left 99 PDV orders without items.

Auth initialization must defer to newer auth events, ignore stale role responses across identities, and retry failed role lookups instead of treating connection errors as missing access; this prevents spurious redirects without overriding genuine sign-out or server-side RLS.

Account deletion prerequisites use the shared confirmed-query guard; failed or unknown relationship queries must never authorize deletion, because a network error is not proof that an account has no remaining relationships.

Login must not depend on the device clock: `src/integrations/supabase/client.ts` passes `clockSafeFetch`, which drops the server-clock `expires_at` from auth responses so auth-js times refreshes from `expires_in`. Without it, a store PC whose clock runs an hour ahead refreshes on every request until the rate limit signs it out. Keep it when regenerating the client. "Sair" signs out only the current device (`scope: "local"`) because each store shares one account across its PC and phones.

Database triggers and pg_cron jobs must call this project's Edge Functions (`yltsrnmzlsxfdgnrsbio.supabase.co`). The old Lovable Cloud project (`kcjrrnxsqdcgjqplgiku`) no longer exists; WhatsApp dispatch kept calling it until November 2026 and no message was sent.

iFood and Quero orders are debited from stock only by `debit_external_order_stock`, once, on delivery; `recompute_order_stock` must skip every external source. Both write `order_consumption` movements for the same order, so from June to December 2026 the recompute credited back every Quero debit in the same transaction.

External items are matched by `match_external_product`: a link the store saved by hand, then the normalized name, then at least 90% equal letters when only one menu name qualifies. Paused products match too, because the platform still sold them. Numbers must be identical in approximate matches: "100 Coxinhas" and "300 Coxinhas" differ by one character but debit different amounts. Unmatched items are debited by hand through `link_external_stock_item`, which locks the log row so a double click cannot debit twice.

Own-order stock consumption uses `order_stock_components`; an included option is skipped only when its product already consumes the same group, while additional options remain additive. Movement details are immutable launch-time snapshots, never reconstructed from today's menu, because historical configuration may have changed. Order row locks serialize debits and deferred item triggers process complete item writes, including external orders imported already delivered.
