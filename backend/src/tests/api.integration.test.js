/**
 * api.integration.test.js — Backend Smoke & Auth Integration Tests
 * Uses Node's built-in test runner and Supertest to verify public health
 * endpoints and ensure protected routes reject unauthenticated requests.
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

// Import Express app directly (no live server port or DB connection needed for these checks)
const app = require("../app");

// Verify root endpoint responds with 200 OK and expected live status payload
test("GET / should return API status", async () => {
  const response = await request(app).get("/");

  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
  assert.equal(response.body.message, "CitySync API is live");
});

// Verify /api/health endpoint responds with 200 OK for monitoring/health checks
test("GET /api/health should return backend health status", async () => {
  const response = await request(app).get("/api/health");

  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
  assert.equal(response.body.message, "CitySync backend is running");
});

// Verify auth middleware blocks unauthenticated access to project listings
test("GET /api/projects should reject requests without a token", async () => {
  const response = await request(app).get("/api/projects");

  assert.equal(response.status, 401);
  assert.equal(response.body.message, "Authentication token is required");
});

// Verify auth middleware blocks unauthenticated access to current-user profile
test("GET /api/auth/me should reject requests without a token", async () => {
  const response = await request(app).get("/api/auth/me");

  assert.equal(response.status, 401);
  assert.equal(response.body.message, "Authentication token is required");
});
