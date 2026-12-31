import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { convertValue, toReadOnlyQuery } from "../src/snowflake.js";

test("rejects anything but a single SELECT", () => {
  for (const sql of ["delete from t", "select 1; drop table t", "update t set a=1"]) {
    assert.throws(() => toReadOnlyQuery(sql));
  }
  assert.match(toReadOnlyQuery("select * from t;"), /LIMIT 200$/);
});

test("converts Snowflake dates and timestamps", () => {
  assert.equal(convertValue("0", "date"), "1970-01-01");
  assert.equal(convertValue("86400.000000000 1440", "timestamp_tz"), "1970-01-02T00:00:00.000Z");
});

test("checks the access code and runs a SonarQube tool round trip", async () => {
  const realFetch = globalThis.fetch;
  const urls = [];
  globalThis.fetch = async (url, options) => {
    if (String(url).startsWith("http://127.0.0.1")) return realFetch(url, options);
    urls.push(String(url));
    return Response.json({ paging: { total: 1 }, issues: [{ message: "Null check", component: "p:src/a.js", line: 3 }] });
  };
  const sent = [];
  const client = { interactions: { create: async (request) => {
    sent.push(request);
    return sent.length === 1
      ? { id: "one", steps: [{ type: "function_call", id: "c1", name: "sonar_issues", arguments: { category: "bugs" } }] }
      : { id: "two", steps: [], output_text: "One bug." };
  } } };
  const env = { APP_ACCESS_CODE: "secret", SONAR_URL: "https://sonar.example", SONAR_TOKEN: "t", SONAR_PROJECT_KEY: "p" };
  const server = createApp({ env, client }).listen(0);
  const call = (code) => fetch(`http://127.0.0.1:${server.address().port}/api/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${code}` },
    body: JSON.stringify({ question: "Any bugs?" }),
  });
  try {
    assert.equal((await call("wrong")).status, 401);
    assert.deepEqual(await (await call("secret")).json(), { answer: "One bug.", id: "two", sources: ["SonarQube"] });
    assert.match(urls[0], /components=p.*impactSoftwareQualities=RELIABILITY/);
    assert.equal(sent[1].previous_interaction_id, "one");
  } finally {
    globalThis.fetch = realFetch;
    server.close();
  }
});
