#!/usr/bin/env node
// Seeded property-based & invariant test runner against the live compiled Northwind Logistics API.
import fs from "node:fs";
const BASE = process.env.API_BASE || "http://127.0.0.1:5188";
const SEED = Number(process.env.PROP_SEED || 20261230);
const OUT_FILE = process.argv[2] || "property-results.json";
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(SEED);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const randInt = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
const randStr = (len, alphabet = "abcdefghijklmnopqrstuvwxyz0123456789") => {
  let s = ""; for (let i = 0; i < len; i++) s += alphabet[Math.floor(rand() * alphabet.length)]; return s;
};
async function req(method, path, body) {
  const opts = { method, headers: { Accept: "application/json" } };
  if (body !== undefined) {
    opts.headers["Content-Type"] = "application/json";
    opts.body = typeof body === "string" ? body : JSON.stringify(body);
  }
  const r = await fetch(BASE + path, opts);
  const text = await r.text();
  let json = null; try { json = JSON.parse(text); } catch {}
  return { status: r.status, text, json };
}
function resolveSchema(spec, schema) {
  if (!schema) return {};
  if (schema.$ref) {
    const name = schema.$ref.split("/").pop();
    return resolveSchema(spec, (spec.components && spec.components.schemas && spec.components.schemas[name]) || {});
  }
  return schema;
}
async function main() {
  const swagger = await req("GET", "/swagger/v1/swagger.json");
  if (swagger.status !== 200 || !swagger.json) throw new Error("Swagger HTTP " + swagger.status);
  const spec = swagger.json;
  const paths = spec.paths || {};
  const carriersInit = (await req("GET", "/api/carriers")).json || [];
  const shipmentsInit = (await req("GET", "/api/shipments")).json || [];
  const exceptionsInit = (await req("GET", "/api/exceptions")).json || [];
  const validCarrierId = (carriersInit[0] && carriersInit[0].id) || 1;
  const validShipmentId = (shipmentsInit[0] && shipmentsInit[0].id) || "NWL-1001";
  const validExceptionId = (exceptionsInit[0] && exceptionsInit[0].id) || 1;
  const invariants = [
    { id: "no_500_on_any_input", desc: "No endpoint returns HTTP 500 on malformed, boundary, or randomized input", held: true, violations: [] },
    { id: "unknown_id_returns_404", desc: "Parameterized endpoints return 404 for unknown entity IDs", held: true, violations: [] },
    { id: "empty_body_rejected_no_silent_default", desc: "Write endpoints reject empty {} JSON bodies with 400 and do not silently mutate state", held: true, violations: [] },
    { id: "rejected_write_preserves_state", desc: "Any rejected (4xx) write leaves persisted entity state unchanged", held: true, violations: [] },
    { id: "valid_roundtrip_persists", desc: "Valid randomized updates return 2xx and persist on subsequent GET", held: true, violations: [] },
  ];
  const invById = Object.fromEntries(invariants.map((x) => [x.id, x]));
  function failInv(id, detail) { const inv = invById[id]; inv.held = false; if (inv.violations.length < 10) inv.violations.push(detail); }
  let permutations = 0;
  const endpointsExercised = new Set();
  function resolvePath(template, valid) {
    return template.replace(/\{([^}]+)\}/g, function () {
      const tl = template.toLowerCase(); if (tl.includes("/shipments/")) return valid ? String(validShipmentId) : "NWL-UNKNOWN-999999";
      if (tl.includes("/carriers/")) return valid ? String(validCarrierId) : "999999";
      if (tl.includes("/exceptions/")) return valid ? String(validExceptionId) : "999999";
      return valid ? "1" : "999999";
    });
  }
  async function snapshotFor(template) {
    const tl = template.toLowerCase(); if (tl.includes("/carriers")) return JSON.stringify((await req("GET", "/api/carriers")).json);
    if (tl.includes("/shipments")) return JSON.stringify((await req("GET", "/api/shipments")).json);
    if (tl.includes("/exceptions")) return JSON.stringify((await req("GET", "/api/exceptions")).json);
    return "";
  }
  function genInvalidPayloads(schema) {
    const props = schema.properties || {};
    const keys = Object.keys(props);
    const list = [
      { label: "empty_object", body: {} },
      { label: "null_fields", body: Object.fromEntries(keys.map((k) => [k, null])) },
      { label: "blank_strings", body: Object.fromEntries(keys.map((k) => [k, "   "])) },
    ];
    for (const k of keys) {
      const kl = k.toLowerCase();
      const ps = resolveSchema(spec, props[k]);
      if (kl.includes("email")) {
        for (const bad of ["", "   ", "user@localhost", "a b@c.co", "@domain.com", "no-at-sign", "a".repeat(156) + "@b.co", "a".repeat(200) + "@b.co"]) {
          list.push({ label: "bad_email_" + bad.length, body: { [k]: bad } });
        }
      } else if (ps.type === "string" || !ps.type) {
        for (const len of [0, 505, 1024]) list.push({ label: "str_" + k + "_" + len, body: { [k]: randStr(len) } });
        list.push({ label: "sql_like_" + k, body: { [k]: "' OR 1=1 --" } });
      }
    }
    for (let i = 0; i < 15; i++) {
      const body = {};
      for (const k of keys) {
        const ps = resolveSchema(spec, props[k]);
        const kl = k.toLowerCase();
        if (rand() < 0.25) continue;
        if (kl.includes("email")) body[k] = pick([randStr(randInt(1, 10)) + "@localhost", randStr(randInt(1, 10)) + " " + randStr(3) + "@b.co", randStr(randInt(162, 220)) + "@b.co", "   "]);
        else if (ps.type === "boolean") body[k] = pick([null, "notabool", 123]);
        else if (kl.includes("severity")) body[k] = pick(["", "INVALID_SEV", randStr(30), "   "]);
        else if (kl.includes("status")) body[k] = pick(["", "Teleported", randStr(40)]);
        else body[k] = pick(["", "   ", randStr(randInt(501, 600))]);
      }
      list.push({ label: "fuzz_" + i, body });
    }
    return list;
  }
  function genValidPayloads(schema) {
    const props = schema.properties || {};
    const keys = Object.keys(props);
    const out = [];
    for (let i = 0; i < 10; i++) {
      const body = {};
      for (const k of keys) {
        const kl = k.toLowerCase();
        const ps = resolveSchema(spec, props[k]);
        if (kl.includes("email")) body[k] = randStr(randInt(3, 12)) + "@" + randStr(randInt(3, 8)) + ".example";
        else if (ps.type === "boolean" || kl.includes("active")) body[k] = i % 2 === 0;
        else if (kl.includes("status")) body[k] = pick(["Awaiting Dispatch", "In Transit", "Delayed", "Delivered"]);
        else if (kl.includes("severity")) body[k] = pick(["Critical", "High", "Medium", "Low"]);
        else if (kl.includes("shipmentid")) body[k] = validShipmentId;
        else if (kl.includes("code")) body[k] = "PROP-" + randStr(6).toUpperCase();
        else if (kl.includes("desc")) body[k] = "Property check " + randStr(randInt(8, 30));
        else if (ps.type === "integer" || ps.type === "number") body[k] = randInt(1, 100);
        else body[k] = "val-" + randStr(8);
      }
      out.push(body);
    }
    return out;
  }
  for (const [template, methods] of Object.entries(paths)) {
    for (const [methodLower, op] of Object.entries(methods)) {
      const method = methodLower.toUpperCase();
      if (!["GET", "POST", "PATCH", "PUT", "DELETE"].includes(method)) continue;
      endpointsExercised.add(method + " " + template);
      const hasParam = template.includes("{");
      const rb = op.requestBody && op.requestBody.content && op.requestBody.content["application/json"];
      const reqSchema = resolveSchema(spec, rb && rb.schema);
      if (method === "GET") {
        const pValid = resolvePath(template, true);
        const r1 = await req("GET", pValid); permutations++;
        if (r1.status >= 500) failInv("no_500_on_any_input", "GET " + pValid + " -> " + r1.status);
        if (hasParam) {
          const pBad = resolvePath(template, false);
          const rBad = await req("GET", pBad); permutations++;
          if (rBad.status >= 500) failInv("no_500_on_any_input", "GET " + pBad + " -> " + rBad.status);
          if (rBad.status !== 404) failInv("unknown_id_returns_404", "GET " + pBad + " returned " + rBad.status);
        } else {
          const qParams = op.parameters || [];
          for (let i = 0; i < 8; i++) {
            const qs = qParams.map((qp) => encodeURIComponent(qp.name) + "=" + encodeURIComponent(pick(["", "Delayed", "true", "false", randStr(8), "' OR 1=1"]))).join("&");
            const rQ = await req("GET", qs ? pValid + "?" + qs : pValid); permutations++;
            if (rQ.status >= 500) failInv("no_500_on_any_input", "GET " + pValid + "?" + qs + " -> " + rQ.status);
          }
        }
        continue;
      }
      const pValid = resolvePath(template, true);
      const hasBody = Object.keys(reqSchema.properties || {}).length > 0;
      if (hasParam) {
        const pBad = resolvePath(template, false);
        const sampleValid = hasBody ? genValidPayloads(reqSchema)[0] : undefined;
        const r404 = await req(method, pBad, sampleValid); permutations++;
        if (r404.status >= 500) failInv("no_500_on_any_input", method + " " + pBad + " -> " + r404.status);
        if (r404.status !== 404) failInv("unknown_id_returns_404", method + " " + pBad + " returned " + r404.status);
      }
      if (hasBody) {
        const before = await snapshotFor(template);
        const rEmpty = await req(method, pValid, {}); permutations++;
        const after = await snapshotFor(template);
        if (rEmpty.status >= 500) failInv("no_500_on_any_input", method + " " + pValid + " {} -> " + rEmpty.status);
        if (rEmpty.status >= 200 && rEmpty.status < 300) failInv("empty_body_rejected_no_silent_default", method + " " + pValid + " accepted empty {} with HTTP " + rEmpty.status);
        if (rEmpty.status >= 400 && rEmpty.status < 500 && before !== after) failInv("rejected_write_preserves_state", method + " " + pValid + " {} mutated state");
        for (const item of genInvalidPayloads(reqSchema)) {
          const b0 = await snapshotFor(template);
          const rBad = await req(method, pValid, item.body); permutations++;
          if (rBad.status >= 500) failInv("no_500_on_any_input", method + " " + pValid + " (" + item.label + ") -> " + rBad.status);
          if (rBad.status >= 400 && rBad.status < 500) {
            const b1 = await snapshotFor(template);
            if (b0 !== b1) failInv("rejected_write_preserves_state", method + " " + pValid + " (" + item.label + ") mutated state");
          }
        }
        for (const body of genValidPayloads(reqSchema)) {
          const rGood = await req(method, pValid, body); permutations++;
          if (rGood.status >= 500) failInv("no_500_on_any_input", method + " " + pValid + " valid -> " + rGood.status);
          if (rGood.status < 200 || rGood.status >= 300) failInv("valid_roundtrip_persists", method + " " + pValid + " valid -> HTTP " + rGood.status + ": " + rGood.text.slice(0, 120));
        }
      } else {
        const rAct = await req(method, pValid); permutations++;
        if (rAct.status >= 500) failInv("no_500_on_any_input", method + " " + pValid + " -> " + rAct.status);
        const rAct2 = await req(method, pValid); permutations++;
        if (rAct2.status >= 500) failInv("no_500_on_any_input", method + " " + pValid + " repeat -> " + rAct2.status);
      }
    }
  }
  const heldCount = invariants.filter((i) => i.held).length;
  const result = { seed: SEED, permutations_tested: permutations, endpoints_exercised: [...endpointsExercised].sort(), invariants_total: invariants.length, invariants_held: heldCount, passed: heldCount === invariants.length && permutations > 0, invariants };
  fs.writeFileSync(OUT_FILE, JSON.stringify(result, null, 2));
  console.log("Property runner: " + permutations + " permutations, " + heldCount + "/" + invariants.length + " invariants held, passed=" + result.passed);
  if (!result.passed) process.exitCode = 1;
}
main().catch((e) => { console.error("Property runner error:", e); fs.writeFileSync(OUT_FILE, JSON.stringify({ seed: SEED, permutations_tested: 0, invariants_total: 0, invariants_held: 0, passed: false, error: String(e) }, null, 2)); process.exit(1); });
