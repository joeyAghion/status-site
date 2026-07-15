import { Hono } from 'hono';
import type { ComponentStatus, Env, IncidentImpact, IncidentStatus } from '../types';
import { COMPONENT_STATUSES, INCIDENT_IMPACTS, INCIDENT_STATUSES } from '../status';
import {
  addIncidentUpdate,
  createComponent,
  createIncident,
  deleteComponent,
  getComponent,
  getIncidentWithDetails,
  listAllIncidentsForAdmin,
  listComponents,
  updateComponentDetails,
  updateComponentStatus,
} from '../db';
import { Layout } from '../views/layout';
import { AdminDashboard } from '../views/admin/dashboard';
import { NewIncident } from '../views/admin/newIncident';
import { ManageIncident } from '../views/admin/manageIncident';
import { EditComponent } from '../views/admin/editComponent';

export const adminRoutes = new Hono<{ Bindings: Env }>();

function firstString(value: string | File | (string | File)[] | undefined): string {
  const v = Array.isArray(value) ? value[0] : value;
  return typeof v === 'string' ? v : '';
}

function asStringArray(value: string | File | (string | File)[] | undefined): string[] {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return list.filter((v): v is string => typeof v === 'string');
}

function asComponentStatus(value: string): ComponentStatus {
  return (COMPONENT_STATUSES as string[]).includes(value) ? (value as ComponentStatus) : 'operational';
}

function asIncidentStatus(value: string): IncidentStatus {
  return (INCIDENT_STATUSES as string[]).includes(value) ? (value as IncidentStatus) : 'investigating';
}

function asIncidentImpact(value: string): IncidentImpact {
  return (INCIDENT_IMPACTS as string[]).includes(value) ? (value as IncidentImpact) : 'none';
}

adminRoutes.get('/', async (c) => {
  const db = c.env.DB;
  const [components, incidents] = await Promise.all([listComponents(db), listAllIncidentsForAdmin(db)]);

  return c.html(
    <Layout title="Manage">
      <AdminDashboard components={components} incidents={incidents} />
    </Layout>
  );
});

adminRoutes.post('/components', async (c) => {
  const body = await c.req.parseBody();
  const name = firstString(body.name).trim();
  const description = firstString(body.description).trim();
  if (name) {
    await createComponent(c.env.DB, { name, description });
  }
  return c.redirect('/admin');
});

adminRoutes.post('/components/:id/status', async (c) => {
  const body = await c.req.parseBody();
  const status = asComponentStatus(firstString(body.status));
  await updateComponentStatus(c.env.DB, c.req.param('id'), status);
  return c.redirect('/admin');
});

adminRoutes.get('/components/:id/edit', async (c) => {
  const component = await getComponent(c.env.DB, c.req.param('id'));
  if (!component) return c.notFound();

  return c.html(
    <Layout title={`Edit ${component.name}`}>
      <EditComponent component={component} />
    </Layout>
  );
});

adminRoutes.post('/components/:id/edit', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.parseBody();
  const name = firstString(body.name).trim();
  const description = firstString(body.description).trim();
  if (!name) return c.redirect(`/admin/components/${id}/edit`);

  await updateComponentDetails(c.env.DB, id, { name, description });
  return c.redirect('/admin');
});

adminRoutes.post('/components/:id/delete', async (c) => {
  await deleteComponent(c.env.DB, c.req.param('id'));
  return c.redirect('/admin');
});

adminRoutes.get('/incidents/new', async (c) => {
  const components = await listComponents(c.env.DB);
  return c.html(
    <Layout title="New incident">
      <NewIncident components={components} />
    </Layout>
  );
});

adminRoutes.post('/incidents', async (c) => {
  const body = await c.req.parseBody();
  const title = firstString(body.title).trim();
  const bodyText = firstString(body.body).trim();
  if (!title || !bodyText) return c.redirect('/admin/incidents/new');

  const componentIds = asStringArray(body.componentIds);
  const incident = await createIncident(c.env.DB, {
    title,
    impact: asIncidentImpact(firstString(body.impact)),
    status: asIncidentStatus(firstString(body.status)),
    body: bodyText,
    componentIds,
  });

  await Promise.all(
    componentIds.map((componentId) =>
      updateComponentStatus(c.env.DB, componentId, asComponentStatus(firstString(body[`componentStatus-${componentId}`])))
    )
  );

  return c.redirect(`/admin/incidents/${incident.id}`);
});

adminRoutes.get('/incidents/:id', async (c) => {
  const [incident, components] = await Promise.all([
    getIncidentWithDetails(c.env.DB, c.req.param('id')),
    listComponents(c.env.DB),
  ]);
  if (!incident) return c.notFound();

  return c.html(
    <Layout title={incident.title}>
      <ManageIncident incident={incident} components={components} />
    </Layout>
  );
});

adminRoutes.post('/incidents/:id/updates', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.parseBody();
  const bodyText = firstString(body.body).trim();
  if (bodyText) {
    const componentIds = asStringArray(body.componentIds);
    await addIncidentUpdate(c.env.DB, id, {
      status: asIncidentStatus(firstString(body.status)),
      impact: asIncidentImpact(firstString(body.impact)),
      body: bodyText,
      componentIds,
    });

    await Promise.all(
      componentIds.map((componentId) =>
        updateComponentStatus(c.env.DB, componentId, asComponentStatus(firstString(body[`componentStatus-${componentId}`])))
      )
    );
  }
  return c.redirect(`/admin/incidents/${id}`);
});
