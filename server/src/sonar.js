const QUALITY = { bugs: "RELIABILITY", vulnerabilities: "SECURITY", code_smells: "MAINTAINABILITY" };

export const sonarConfigured = (env) => Boolean(env.SONAR_URL && env.SONAR_TOKEN && env.SONAR_PROJECT_KEY);

async function sonarGet(env, path, params) {
  const url = new URL(env.SONAR_URL.replace(/\/+$/, "") + path);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${env.SONAR_TOKEN}` },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`SonarQube returned HTTP ${response.status} for ${path}`);
  return response.json();
}

export async function getProjectOverview(env) {
  const project = env.SONAR_PROJECT_KEY;
  const [measures, gate] = await Promise.all([
    sonarGet(env, "/api/measures/component", {
      component: project,
      metricKeys: "bugs,vulnerabilities,code_smells,security_hotspots,coverage,duplicated_lines_density,ncloc",
    }),
    sonarGet(env, "/api/qualitygates/project_status", { projectKey: project }),
  ]);
  return {
    project,
    qualityGate: gate.projectStatus?.status ?? "NONE",
    failedConditions: (gate.projectStatus?.conditions ?? []).filter((c) => c.status === "ERROR"),
    metrics: Object.fromEntries((measures.component?.measures ?? []).map((m) => [m.metric, m.value])),
  };
}

export async function listIssues(env, { category } = {}) {
  const params = { components: env.SONAR_PROJECT_KEY, resolved: "false", ps: "25", s: "SEVERITY", asc: "false" };
  if (QUALITY[category]) params.impactSoftwareQualities = QUALITY[category];
  const data = await sonarGet(env, "/api/issues/search", params);
  return {
    totalMatching: data.paging?.total ?? data.total,
    shown: data.issues.length,
    issues: data.issues.map((i) => ({
      message: i.message,
      file: i.component?.split(":").pop(),
      line: i.line,
      severity: i.severity,
      impacts: i.impacts,
      rule: i.rule,
    })),
  };
}
