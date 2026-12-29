import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { AxiosError, AxiosHeaders } from "axios";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";

let server, api, transit, activity, catalogue, format, legs, sessions, auth, routes, spots, JourneyLeg, JourneySteps;
let requests = [];
let respond;

const summary = (id = "trip-1", status = 0) => ({
  id, trip_status: status, carried_out_at: "2026-12-09T08:00:00Z", completed_at: null,
  price: 300, time: 15, distance: 2500, distance_estimated: false,
  start_latitude: 9.06, start_longitude: 7.4, stop_latitude: 9.07, stop_longitude: 7.42,
});
const block = (extra = {}) => ({
  route_position: 1, route_geometry: [[9.06, 7.4], [9.07, 7.42]], geometry_source: "road",
  start_node: { name: "Origin", latitude: 9.06, longitude: 7.4 },
  stop_node: { name: "Destination", latitude: 9.07, longitude: 7.42 },
  route: { time: 4, price: 0, transport_modes: ["Walk"] }, ...extra,
});

before(async () => {
  // No dotenv reads, HTTP listener, live account or application database.
  server = await createServer({ configFile: false, envDir: false, optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, watch: null, hmr: false, ws: false }, appType: "custom" });
  ({ api } = await server.ssrLoadModule("/src/common/api.ts"));
  transit = await server.ssrLoadModule("/src/common/transit.ts");
  activity = await server.ssrLoadModule("/src/common/adminActivity.ts");
  catalogue = await server.ssrLoadModule("/src/common/adminCatalogue.ts");
  format = await server.ssrLoadModule("/src/common/format.ts");
  auth = await server.ssrLoadModule("/src/common/auth.ts");
  legs = await server.ssrLoadModule("/src/common/journeyLeg.ts");
  sessions = await server.ssrLoadModule("/src/common/session.ts");
  ({ default: JourneyLeg } = await server.ssrLoadModule("/src/components/journeyLeg.tsx"));
  ({ default: JourneySteps } = await server.ssrLoadModule("/src/components/journeySteps.tsx"));
  routes = await server.ssrLoadModule("/src/common/routeOptions.ts");
  spots = await server.ssrLoadModule("/src/common/savedSpots.ts");
  globalThis.localStorage = { getItem: () => "test-token" };
  api.defaults.adapter = async (config) => {
    requests.push(config);
    return { data: await respond(config), status: 200, statusText: "OK", headers: {}, config };
  };
});
after(async () => { await server?.close(); delete globalThis.localStorage; });
beforeEach(() => { requests = []; respond = () => []; });

test("summary labels work without itineraries and preserve named detail endpoints", () => {
  assert.deepEqual(format.tripLabel(summary()), { from: "9.060, 7.400", to: "9.070, 7.420" });
  assert.equal(format.tripLabel(summary(), [{ name: "Known stop", latitude: 9.06, longitude: 7.4 }]).from, "Known stop");
  assert.deepEqual(format.tripLabel({ ...summary(), itinerary: [block()] }), { from: "Origin", to: "Destination" });
});

test("user and admin lists accept geometry-free summaries and fetch details separately", async () => {
  respond = (config) => config.url === "/user/trips/summary" || config.url === "/admin/trips" ? [summary()] : { ...summary(), itinerary: [block()] };
  const userList = await transit.listTrips({ offset: 0, limit: 21 });
  const adminList = await activity.listAdminTrips({ offset: 0, limit: 21 });
  assert.equal(userList[0].itinerary, undefined);
  assert.equal(adminList[0].itinerary, undefined);
  const signal = new AbortController().signal;
  assert.equal((await transit.getTrip("trip-1", signal)).itinerary.length, 1);
  assert.equal((await activity.getAdminTrip("trip-1", signal)).itinerary.length, 1);
  assert.deepEqual(requests.map((request) => request.url), ["/user/trips/summary", "/admin/trips", "/user/trips/trip-1", "/admin/trips/trip-1"]);
  assert.ok(requests.every((request) => request.headers.get("Authorization") === "Bearer test-token"));
  assert.equal(requests[2].signal, signal);
  assert.equal(requests[3].signal, signal);
});

test("missing itinerary detail is rejected instead of displayed as an empty journey", async () => {
  respond = () => summary();
  await assert.rejects(transit.getTrip("trip-1"), /couldn’t read/);
  await assert.rejects(activity.getAdminTrip("trip-1"), /couldn’t read/);
});

test("stop-ID transit preserves physical endpoints and coordinate planning stays explicit", async () => {
  respond = () => ({ trip_token: "signed-plan", route_count: 0, route_blocks: [] });
  const origin = { kind: "stop", id: "physical-from", name: "Origin", latitude: 9.06, longitude: 7.4 };
  const destination = { kind: "stop", id: "physical-to", name: "Destination", latitude: 9.07, longitude: 7.42 };
  await transit.planTrip(origin, destination, "transit", 1);
  await transit.planTrip({ ...origin, kind: "location" }, destination, "transit", 0);
  await transit.planTrip(origin, destination, "car", 0);
  assert.deepEqual(requests.map((request) => request.url), ["/trip/", "/trip/transit", "/trip/default"]);
  assert.deepEqual(requests[0].params, { start_id: "physical-from", end_id: "physical-to", optimize_by: 1 });
  assert.deepEqual(JSON.parse(requests[1].data), { start_latitude: 9.06, start_longitude: 7.4, stop_latitude: 9.07, stop_longitude: 7.42 });
});

test("status pagination reaches older completed trips and reuses summary batches", async () => {
  respond = ({ params }) => params.offset === 0
    ? Array.from({ length: 100 }, (_, index) => summary(`planned-${index}`))
    : [summary("older-completed", 1)];
  const cache = { trips: [], nextOffset: 0, hasMore: true };
  const completed = await transit.listTripPage(cache, { tripStatus: 1, offset: 0, limit: 21 });
  assert.deepEqual(completed.map((trip) => trip.id), ["older-completed"]);
  assert.deepEqual(requests.map((request) => request.params.offset), [0, 100]);
  const planned = await transit.listTripPage(cache, { tripStatus: 0, offset: 20, limit: 21 });
  assert.equal(planned[0].id, "planned-20");
  assert.equal(requests.length, 2);
});

test("administrator stop search sends the typed name and activity filter to the database endpoint", async () => {
  respond = () => [{ id: "stop-1", name: "Central Market", latitude: 9.06, longitude: 7.4, is_active: true }];
  const signal = new AbortController().signal;
  const matches = await catalogue.searchAdminStops("  cen  ", true, signal);
  assert.equal(matches[0].name, "Central Market");
  assert.equal(requests[0].url, "/admin/stops/search");
  assert.deepEqual(requests[0].params, { name: "cen", is_active: "true", limit: 11 });
  assert.equal(requests[0].signal, signal);
  assert.equal(requests[0].headers.get("Authorization"), "Bearer test-token");
  await catalogue.searchAdminStops("Closed", false);
  assert.equal(requests[1].params.is_active, "false");
  assert.deepEqual(await catalogue.searchAdminStops(" c "), []);
  assert.equal(requests.length, 2);
});

test("saved stop selections resolve by ID without excluding inactive endpoints", async () => {
  respond = () => [{ id: "old-stop", name: "Old boarding point", is_active: false }];
  assert.equal((await catalogue.getAdminStop("old-stop")).name, "Old boarding point");
  assert.deepEqual(requests[0].params, { stop_id: "old-stop", limit: 1 });
  respond = () => [];
  await assert.rejects(catalogue.getAdminStop("missing"), /no longer available/);
});

test("shared itinerary rendering distinguishes walks from reportable rides", () => {
  assert.equal(legs.journeyLeg(block()).walking, true);
  const render = (value) => renderToStaticMarkup(createElement(MemoryRouter, null, createElement("ol", null, createElement(JourneyLeg, { block: value, index: 0, last: true, showReferences: true }))));
  const walk = render(block({ route_id: "walk-1" }));
  assert.match(walk, /No fare/);
  const ride = render(block({ route_id: "ride-1", route: { time: 5, price: 100, transport_modes: ["Bus"] } }));
  assert.match(ride, /ride-1/);
  assert.doesNotMatch(ride, /No fare/);
});

test("journey steps offer a report link on rides but never on walks", () => {
  const ride = block({ route_id: "ride-1", route: { time: 5, price: 100, transport_modes: ["Bus"] } });
  const render = (blocks, reportEach = true) => renderToStaticMarkup(createElement(MemoryRouter, null, createElement(JourneySteps, { blocks, reportEach })));
  assert.doesNotMatch(render([block({ route_id: "walk-1" })]), /Report this route/);
  assert.match(render([ride]), /Report this route/);
  assert.doesNotMatch(render([ride], false), /Report this route/);
  assert.match(render([ride, ride]), /Change at Origin/);
});

test("suggested routes merge identical plans and sort by fare or time", () => {
  const plan = (token, price, time, legsCount = 1) => ({ trip_token: token, route_count: 1, route_blocks: Array.from({ length: legsCount }, () => block({ route: { time, price, transport_modes: ["Bus"] } })) });
  const same = routes.routeOptions([{ trip: plan("a", 100, 9), mode: "transit", tag: "Lowest fare" }, { trip: plan("b", 100, 9), mode: "transit", tag: "Fastest" }]);
  assert.deepEqual(same.map(({ trip, tags }) => [trip.trip_token, tags]), [["a", ["Lowest fare", "Fastest"]]]);
  const two = routes.routeOptions([{ trip: plan("cheap", 100, 9, 2), mode: "transit" }, { trip: plan("quick", 300, 4), mode: "transit" }]);
  assert.deepEqual(routes.sortOptions(two, "price").map(({ trip }) => trip.trip_token), ["cheap", "quick"]);
  assert.deepEqual(routes.sortOptions(two, "time").map(({ trip }) => trip.trip_token), ["quick", "cheap"]);
  assert.deepEqual(routes.legChain(two[0].trip.route_blocks), ["bus", "change", "bus"]);
});

test("spots kept on the device survive damaged storage and stay unique", () => {
  assert.deepEqual(spots.parseSpots("{oops"), spots.emptySpots);
  assert.deepEqual(spots.parseSpots('{"home":{"name":"x"},"saved":7}'), spots.emptySpots);
  const spot = (id) => ({ kind: "stop", id, name: id, latitude: 9, longitude: 7 });
  let kept = spots.emptySpots;
  for (const id of ["a", "b", "a"]) kept = spots.withRecent(kept, spot(id));
  assert.deepEqual(kept.recent.map(({ id }) => id), ["a", "b"]);
  kept = spots.withSavedToggled(kept, spot("a"));
  assert.equal(kept.saved.length, 1);
  assert.equal(spots.withSavedToggled(kept, spot("a")).saved.length, 0);
});

test("an accepted plan is sent back unchanged and returns the saved trip", async () => {
  respond = () => ({ ...summary(), itinerary: [block()] });
  assert.equal((await transit.acceptTrip("signed-plan")).id, "trip-1");
  assert.equal(requests[0].url, "/trip/accept");
  assert.deepEqual(JSON.parse(requests[0].data), { trip_token: "signed-plan" });
});

test("Google sign-in returns the saved verifier once and rejects a mismatched state", async () => {
  const saved = new Map();
  globalThis.sessionStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value), removeItem: (key) => saved.delete(key) };
  let destination;
  globalThis.window = { location: { assign: (url) => { destination = url; } } };
  try {
    respond = ({ url }) => url === "/auth/google/authorize" ? { authorization_url: "https://accounts.google.test", state: "state-1", code_verifier: "verifier-1" } : { access_token: "token-1", id: "user-1" };
    await auth.startGoogleSignIn();
    assert.equal(destination, "https://accounts.google.test");
    assert.equal((await auth.loginWithGoogle("code-1", "state-1")).token, "token-1");
    assert.deepEqual(JSON.parse(requests[1].data), { code: "code-1", code_verifier: "verifier-1" });
    await assert.rejects(auth.loginWithGoogle("code-1", "state-1"), /expired/);
    await auth.startGoogleSignIn();
    await assert.rejects(auth.loginWithGoogle("code-2", "forged"), /expired/);
    assert.equal(requests.filter((request) => request.url === "/auth/google/login").length, 1);
  } finally {
    delete globalThis.sessionStorage;
    delete globalThis.window;
  }
});

test("account emails stay out of request URLs", async () => {
  respond = () => ({ message: "sent" });
  await auth.requestPasswordRecovery(" me@example.com ");
  await auth.resendVerification("me@example.com");
  assert.deepEqual(requests.map((request) => request.url), ["/auth/password-recovery", "/auth/verify-email/resend"]);
  assert.ok(requests.every((request) => JSON.parse(request.data).email === "me@example.com"));
});

test("only revoked current sessions and inactive accounts require sign-out", () => {
  const failure = (status, token, detail) => new AxiosError("Rejected", undefined, { headers: new AxiosHeaders(token ? { Authorization: `Bearer ${token}` } : {}) }, undefined, { status, data: { detail } });
  assert.equal(sessions.isSessionRejected(failure(401, "current"), "current"), true);
  assert.equal(sessions.isSessionRejected(failure(403, "current", "Inactive user"), "current"), true);
  assert.equal(sessions.isSessionRejected(failure(401, "old"), "current"), false);
  assert.equal(sessions.isSessionRejected(failure(401), "current"), false);
  assert.equal(sessions.isSessionRejected(failure(403, "current", "pending activation"), "current"), false);
  assert.equal(sessions.isSessionRejected(failure(429, "current"), "current"), false);
  assert.equal(sessions.isSessionRejected(new Error("Offline"), "current"), false);
});
