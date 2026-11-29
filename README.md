# Hitch Hiker Web

Web application for the Hitch Hiker Software.

Run `npm install` and `npm run dev` to start the frontend.

Authentication uses the existing Hitch Hiker API. Set `vite_backend_url` to the server origin (for local development, `http://127.0.0.1:8000`). The optional `vite_backend_version` sets the API prefix and defaults to `/api/v1`. Uppercase `VITE_BACKEND_URL` and `VITE_BACKEND_VERSION` are also supported. Restart the Vite development server after changing environment variables. Without a backend URL, requests use `/api/v1` on the frontend origin.

The account modal supports registration with full name, email, and password, and sign-in with email and password. A successful registration signs the user in. The app restores the account from the saved access token on refresh, and logout removes that token.

Accounts without a full name show a pencil in Settings and the profile menu. It opens a form that saves the name through `/user/profile/add-fullname` and updates the account immediately. This endpoint allows adding a name once; existing names remain read-only.

“Forgot password” in the sign-in modal and the Password section in Settings request an email recovery link. The backend must have email delivery configured and `FRONTEND_HOST` set to this frontend’s origin. Links open the public `/reset-password?token=…` page; a successful reset clears the local session and requires signing in again. Recovery responses do not reveal whether an account exists.

The authenticated app starts at `/dashboard`, with a desktop sidebar and mobile bottom navigation for Home, Trips, and Places. Home shows an interactive Abuja map, bus-stop signs, stop search, transit/car planning, route geometry and journey steps. Trips defaults to Completed, with a Planned filter, date filters, 20-item pagination, stored itineraries and explicit trip completion. The API currently returns mixed statuses; the frontend caches batches of 100 and fills each displayed page with matching trips, including older journeys. Its all-time travel totals use `/user/stats`: completed trips, fares spent, distance in metres and durations in minutes. Totals refresh after completing a journey and stay independent of history date filters. Places supports catalogue search, categories and directions. Settings displays account details and password recovery.

Contribute is available in the profile menu at `/dashboard/contribute`. Signed-in users can report an issue from a stop, place or route segment. `/contribute/validate` checks access before offering registration: active contributors can submit, pending profiles can check for activation, and only users without a profile can request access. Adding stops, routes and places requires a contributor profile activated by an administrator; submissions, owned-place edits and archival requests then await review. Longer forms use short steps with Back and Next controls, preserve entered details and send only from the final step. The current API has no submission-history endpoint, so the frontend displays submission references after successful requests.

Settings uses two columns on wide screens and one column on smaller screens. Settings → Appearance offers Light, Dark and System, with neutral charcoal surfaces and blue primary accents in dark mode. System is the default and follows device appearance changes. The preference is saved on this device, syncs between browser tabs, and applies before the app renders. Maps, illustrations, forms and feedback share theme-aware colors. Input placeholders use a consistent 13px Instrument Sans style.

The map loads a pinned Leaflet 1.9.4 browser build from unpkg and uses OpenStreetMap tiles with visible attribution. Dark mode keeps a softly dimmed color basemap, with visible road colors, blue journey lines and dark map controls. An internet connection is needed for these map resources. Stops and places are loaded in batches of 100 and kept in memory while navigating the app; search filters the loaded catalogue, and “Load more” expands it. Route planning runs only on explicit submission because the API saves each generated plan to trip history.
