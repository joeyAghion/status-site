import type { FC } from 'hono/jsx';
import type { Component, Incident } from '../../types';
import { COMPONENT_STATUSES, COMPONENT_STATUS_LABEL } from '../../status';
import { formatDateTime } from '../../format';
import { ImpactChip, IncidentStatusChip } from '../chips';

export const AdminDashboard: FC<{ components: Component[]; incidents: Incident[] }> = ({
  components,
  incidents,
}) => (
  <>
    <div class="card">
      <h1>Manage status site</h1>
      <p class="muted">
        This view has no authentication in local development. In production it is restricted via
        Cloudflare Access.
      </p>
    </div>

    <div class="card">
      <h2>Components</h2>
      {components.map((c) => (
        <div class="component-row">
          <div>
            <strong>{c.name}</strong> <a href={`/admin/components/${c.id}/edit`} class="muted">
              edit
            </a>
            {c.description && <div class="muted">{c.description}</div>}
          </div>
          <form class="inline" method="post" action={`/admin/components/${c.id}/status`}>
            <select name="status" style={{ display: 'inline-block', width: 'auto', marginBottom: 0 }}>
              {COMPONENT_STATUSES.map((status) => (
                <option value={status} selected={status === c.status}>
                  {COMPONENT_STATUS_LABEL[status]}
                </option>
              ))}
            </select>
            <button type="submit" class="secondary">
              Update
            </button>
          </form>
        </div>
      ))}

      <h2 style={{ marginTop: '24px' }}>Add a component</h2>
      <form method="post" action="/admin/components">
        <label for="name">Name</label>
        <input type="text" id="name" name="name" required />
        <label for="description">Description</label>
        <input type="text" id="description" name="description" />
        <button type="submit">Add component</button>
      </form>
    </div>

    <div class="card">
      <h2>
        Incidents <a href="/admin/incidents/new" style={{ float: 'right', fontSize: '0.9rem' }}>+ New incident</a>
      </h2>
      {incidents.length === 0 && <p class="muted">No incidents yet.</p>}
      {incidents.map((incident) => (
        <div class="incident-row">
          <div>
            <a class="incident-link" href={`/admin/incidents/${incident.id}`}>
              {incident.title}
            </a>
            <div class="muted">{formatDateTime(incident.created_at)}</div>
          </div>
          <div>
            <ImpactChip impact={incident.impact} /> <IncidentStatusChip status={incident.status} />
          </div>
        </div>
      ))}
    </div>
  </>
);
