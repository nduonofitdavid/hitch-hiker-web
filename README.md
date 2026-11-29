# Hitch Hiker Web

Web application for the Hitch Hiker Software.

Run `npm install` and `npm run dev` to start the frontend.

Authentication uses the existing Hitch Hiker API. Set `vite_backend_url` to the server origin (for local development, `http://127.0.0.1:8000`). The optional `vite_backend_version` sets the API prefix and defaults to `/api/v1`. Uppercase `VITE_BACKEND_URL` and `VITE_BACKEND_VERSION` are also supported. Restart the Vite development server after changing environment variables. Without a backend URL, requests use `/api/v1` on the frontend origin.

The account modal supports registration with full name, email, and password, and sign-in with email and password. A successful registration signs the user in. The app restores the account from the saved access token on refresh, and logout removes that token.

The authenticated app starts at `/dashboard`, with a desktop sidebar and mobile bottom navigation for Home, Trips, and Places. Home shows an interactive Abuja map, bus-stop signs, stop search, transit/car planning, route geometry and journey steps. Trips provides date filters, 20-item pagination, stored itineraries and explicit trip completion. Places supports catalogue search, categories and directions. Settings displays account details.

The map loads a pinned Leaflet 1.9.4 browser build from unpkg and uses OpenStreetMap tiles with visible attribution. An internet connection is needed for these map resources. Stops and places are loaded in batches of 100 and kept in memory while navigating the app; search filters the loaded catalogue, and “Load more” expands it. Route planning runs only on explicit submission because the API saves each generated plan to trip history.
