import assert from "node:assert/strict";
import test from "node:test";
import { isAllowedOrigin } from "../config/allowedOrigins.js";

test("uses the configured client origin when the request is checked", () => {
  const previousClientUrl = process.env.CLIENT_URL;
  process.env.CLIENT_URL = "https://foodie.example";

  try {
    assert.equal(isAllowedOrigin("https://foodie.example"), true);
    assert.equal(isAllowedOrigin("https://untrusted.example"), false);
  } finally {
    if (previousClientUrl === undefined) {
      delete process.env.CLIENT_URL;
    } else {
      process.env.CLIENT_URL = previousClientUrl;
    }
  }
});
