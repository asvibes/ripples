const MAX_ROWS = 200;

export const snowflakeConfigured = (env) =>
  Boolean(env.SNOWFLAKE_ACCOUNT_URL && env.SNOWFLAKE_TOKEN && env.SNOWFLAKE_ROLE &&
    env.SNOWFLAKE_WAREHOUSE && env.SNOWFLAKE_DATABASE);

// A first filter only. The real protection is a role that has SELECT and nothing else.
export function toReadOnlyQuery(sql) {
  const text = String(sql ?? "").trim().replace(/;\s*$/, "");
  if (!/^(select|with)\b/i.test(text)) throw new Error("Only SELECT queries are allowed.");
  if (text.includes(";")) throw new Error("Only one statement is allowed.");
  return `SELECT * FROM (\n${text}\n) LIMIT ${MAX_ROWS}`;
}

// The SQL API sends every value as a string, with dates as day or second counts.
export function convertValue(value, type) {
  if (value === null) return null;
  if (type === "date") return new Date(Number(value) * 86400000).toISOString().slice(0, 10);
  if (type.startsWith("timestamp")) return new Date(Number(value.split(" ")[0]) * 1000).toISOString();
  return value;
}

async function call(env, path, options = {}) {
  const response = await fetch(env.SNOWFLAKE_ACCOUNT_URL.replace(/\/+$/, "") + path, {
    ...options,
    headers: {
      Authorization: `Bearer ${env.SNOWFLAKE_TOKEN}`,
      "X-Snowflake-Authorization-Token-Type": "PROGRAMMATIC_ACCESS_TOKEN",
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(50000),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || `Snowflake returned HTTP ${response.status}`);
  return { status: response.status, body };
}

async function execute(env, statement, bindings) {
  const { status, body } = await call(env, "/api/v2/statements", {
    method: "POST",
    body: JSON.stringify({
      statement,
      bindings,
      timeout: 45,
      role: env.SNOWFLAKE_ROLE,
      warehouse: env.SNOWFLAKE_WAREHOUSE,
      database: env.SNOWFLAKE_DATABASE,
      schema: env.SNOWFLAKE_SCHEMA || "PUBLIC",
      parameters: { MULTI_STATEMENT_COUNT: "1" },
    }),
  });
  if (status === 202) throw new Error("The query took too long. Ask for a narrower result.");
  const columns = body.resultSetMetaData.rowType;
  return (body.data ?? []).map((row) =>
    Object.fromEntries(columns.map((c, i) => [c.name, convertValue(row[i], c.type)])));
}

export async function listTables(env) {
  const rows = await execute(env,
    `SELECT table_name, column_name, data_type FROM information_schema.columns
     WHERE table_schema = ? ORDER BY table_name, ordinal_position LIMIT 1000`,
    { 1: { type: "TEXT", value: (env.SNOWFLAKE_SCHEMA || "PUBLIC").toUpperCase() } });
  return { database: env.SNOWFLAKE_DATABASE, columns: rows };
}

export async function runQuery(env, { sql }) {
  const rows = await execute(env, toReadOnlyQuery(sql));
  return { rowCount: rows.length, truncatedAt: rows.length === MAX_ROWS ? MAX_ROWS : null, rows };
}
