import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { AxiosError, AxiosHeaders } from "axios";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";

let server, api, transit, activity, walkingApi, catalogue, format, walking, legs, sessions, JourneyLeg, WalkingSegmentForm;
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
  walkingApi = await server.ssrLoadModule("/src/common/adminWalking.ts");
  catalogue = await server.ssrLoadModule("/src/common/adminCatalogue.ts");
  format = await server.ssrLoadModule("/src/common/format.ts");
  walking = await server.ssrLoadModule("/src/common/walking.ts");
  legs = await server.ssrLoadModule("/src/common/journeyLeg.ts");
  sessions = await server.ssrLoadModule("/src/common/session.ts");
  ({ default: JourneyLeg } = await server.ssrLoadModule("/src/components/journeyLeg.tsx"));
  ({ default: WalkingSegmentForm } = await server.ssrLoadModule("/src/components/admin/walkingSegmentForm.tsx"));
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
  respond = () => ({ trip_id: "planned", route_count: 0, route_blocks: [] });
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

test("walking geometry preserves longitude first and rejects invalid path shapes", () => {
  assert.deepEqual(walking.parseWalkingGeometry("[[7.4,9.06],[7.41,9.07]]"), [[7.4, 9.06], [7.41, 9.07]]);
  for (const invalid of ["bad json", "null", "[]", "[[7,9]]", "[[7,91],[7,9]]", "[[181,9],[7,9]]", '[["7",9],[7,9]]', "[[7,9,0],[7,9]]", "[[1e999,9],[7,9]]", JSON.stringify(Array(10001).fill([7, 9]))]) {
    assert.throws(() => walking.parseWalkingGeometry(invalid));
  }
});

test("walking management uses directed payloads and the activity endpoint", async () => {
  const payload = { from_stop_id: "from", to_stop_id: "to", time: 4, geometry: [[7.4, 9.06], [7.41, 9.07]], is_active: false };
  respond = ({ method }) => method === "get" ? [] : ({ ...payload, id: "walk-1", price: 0 });
  await walkingApi.listWalkingSegments(20);
  await walkingApi.saveWalkingSegment(payload);
  await walkingApi.saveWalkingSegment({ ...payload, time: 5 }, "walk-1");
  await walkingApi.setWalkingSegmentActivity("walk-1", false);
  assert.deepEqual(requests.map((request) => [request.method, request.url]), [
    ["get", "/admin/walking-segments"], ["post", "/admin/walking-segments"],
    ["put", "/admin/walking-segments/walk-1"], ["put", "/admin/walking-segments/walk-1/activity"],
  ]);
  assert.equal(requests[0].params.offset, 20);
  assert.deepEqual(JSON.parse(requests[1].data), payload);
  assert.equal(requests[3].params.is_active, false);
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

test("walking entry uses two searchable stop choices with internal ID fields", () => {
  const html = renderToStaticMarkup(createElement(WalkingSegmentForm, { onSaved: () => {}, onCancel: () => {} }));
  assert.equal((html.match(/role="combobox"/g) ?? []).length, 2);
  assert.match(html, /type="hidden" name="from_stop_id"/);
  assert.match(html, /type="hidden" name="to_stop_id"/);
  assert.match(html, /Search by stop name/);
  assert.doesNotMatch(html, /Physical stop UUID|Stop reference \(UUID\)/);
});

test("walking leg types work without mode names and legacy Walk legs remain readable", () => {
  for (const leg_type of ["transfer_walk", "access_walk", "egress_walk"]) {
    assert.equal(legs.journeyLeg(block({ leg_type, route: null })).walking, true);
  }
  assert.equal(legs.journeyLeg(block()).walking, true);
  assert.equal(legs.journeyLeg(block({ leg_type: "ride", route: { transport_modes: ["Bus"] } })).walking, false);
});

test("shared itinerary rendering distinguishes walking transfers from reportable rides", () => {
  const render = (value) => renderToStaticMarkup(createElement(MemoryRouter, null, createElement("ol", null, createElement(JourneyLeg, { block: value, index: 0, last: true, reportable: true, showReferences: true }))));
  const transfer = render(block({ leg_type: "transfer_walk", walking_segment_id: "walk-1" }));
  assert.match(transfer, /Walk to the next boarding point/);
  assert.match(transfer, /No fare/);
  assert.match(transfer, /walk-1/);
  assert.doesNotMatch(transfer, /Report this route/);
  const ride = render(block({ leg_type: "ride", route_id: "ride-1", route: { time: 5, price: 100, transport_modes: ["Bus"] } }));
  assert.match(ride, /Report this route/);
  assert.match(ride, /ride-1/);
  assert.doesNotMatch(ride, /No fare/);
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
