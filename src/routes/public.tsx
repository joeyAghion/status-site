import { Hono } from 'hono';
import type { Env } from '../types';
import { deriveOverallStatus } from '../status';
import { listActiveIncidents, listComponents, listIncidentsPage, listRecentResolvedIncidents, getIncidentWithDetails } from '../db';
import { Layout } from '../views/layout';
import { StatusPage } from '../views/statusPage';
import { IncidentDetail } from '../views/incidentDetail';
import { History } from '../views/history';

const RECENT_RESOLVED_LIMIT = 5;
const HISTORY_PAGE_SIZE = 20;

export const publicRoutes = new Hono<{ Bindings: Env }>();

publicRoutes.get('/', async (c) => {
  const db = c.env.DB;
  const components = await listComponents(db);
  const [activeIncidents, recentResolved] = await Promise.all([
    listActiveIncidents(db),
    listRecentResolvedIncidents(db, RECENT_RESOLVED_LIMIT),
  ]);
  const overall = deriveOverallStatus(components.map((component) => component.status));

  return c.html(
    <Layout title="Status">
      <StatusPage
        overall={overall}
        components={components}
        activeIncidents={activeIncidents}
        recentResolved={recentResolved}
      />
    </Layout>
  );
});

publicRoutes.get('/incidents/:id', async (c) => {
  const incident = await getIncidentWithDetails(c.env.DB, c.req.param('id'));
  if (!incident) return c.notFound();

  return c.html(
    <Layout title={incident.title}>
      <IncidentDetail incident={incident} />
    </Layout>
  );
});

publicRoutes.get('/history', async (c) => {
  const page = Math.max(1, Number.parseInt(c.req.query('page') ?? '1', 10) || 1);
  const { incidents, total } = await listIncidentsPage(c.env.DB, page, HISTORY_PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(total / HISTORY_PAGE_SIZE));

  return c.html(
    <Layout title="Incident history">
      <History incidents={incidents} page={page} totalPages={totalPages} />
    </Layout>
  );
});
