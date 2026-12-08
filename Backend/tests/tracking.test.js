import test from "node:test";
import assert from "node:assert/strict";
import {
  getTrackingUpdatePayload,
  isValidCoordinates,
  normalizeCoordinates,
  toGeoJSONPoint,
} from "../services/tracking.js";

test("accepts valid numeric and numeric-string coordinates", () => {
  assert.equal(isValidCoordinates({ lat: 37.7749, lng: -122.4194 }), true);
  assert.deepEqual(normalizeCoordinates({ lat: "37.5", lng: "-122.2" }), {
    lat: 37.5,
    lng: -122.2,
  });
});

test("rejects incomplete and out-of-range coordinates", () => {
  assert.equal(isValidCoordinates({ lat: null, lng: 0 }), false);
  assert.equal(isValidCoordinates({ lat: "", lng: 0 }), false);
  assert.equal(isValidCoordinates({ lat: 91, lng: 0 }), false);
  assert.equal(isValidCoordinates({ lat: 0, lng: 181 }), false);
  assert.equal(normalizeCoordinates({ lat: 0 }), undefined);
});

test("treats omitted or explicitly empty coordinate pairs as unavailable", () => {
  assert.equal(normalizeCoordinates(undefined), null);
  assert.equal(normalizeCoordinates({ lat: "", lng: "" }), null);
});

test("converts restaurant coordinates to GeoJSON longitude-latitude order", () => {
  assert.deepEqual(toGeoJSONPoint({ lat: "12.9716", lng: "77.5946" }), {
    type: "Point",
    coordinates: [77.5946, 12.9716],
  });
});

test("includes the saved customer pin in live tracking updates", () => {
  const payload = getTrackingUpdatePayload({
    _id: "order-123",
    orderStatus: "Placed",
    customer: { coordinates: { lat: 19.076, lng: 72.8777 } },
    tracking: {},
  });

  assert.deepEqual(payload.customerCoordinates, {
    lat: 19.076,
    lng: 72.8777,
  });
});
