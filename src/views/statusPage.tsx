import type { FC } from 'hono/jsx';
import type { Component, IncidentWithDetails } from '../types';
import type { OverallStatus } from '../status';
import { formatDateTime } from '../format';
import { ComponentStatusChip, ImpactChip, IncidentStatusChip } from './chips';

export const StatusPage: FC<{
  overall: OverallStatus;
  components: Component[];
  activeIncidents: IncidentWithDetails[];
  recentResolved: IncidentWithDetails[];
}> = ({ overall, components, activeIncidents, recentResolved }) => (
  <>
    <div class="banner" style={{ background: overall.color }}>
      {overall.label}
    </div>

    <div class="card">
      <h2>Components</h2>
      {components.length === 0 && <p class="muted">No components configured yet.</p>}
      {components.map((c) => (
        <div class="component-row">
          <div>
            <strong>{c.name}</strong>
            {c.description && <div class="muted">{c.description}</div>}
          </div>
          <ComponentStatusChip status={c.status} />
        </div>
      ))}
    </div>

    <div class="card">
      <h2>Active incidents</h2>
      {activeIncidents.length === 0 && <p class="muted">No active incidents.</p>}
      {activeIncidents.map((incident) => (
        <div class="incident-row">
          <div>
            <a class="incident-link" href={`/incidents/${incident.id}`}>
              {incident.title}
            </a>
            <div class="muted">
              {incident.components.map((c) => c.name).join(', ') || 'No components affected'} · Started{' '}
              {formatDateTime(incident.created_at)}
            </div>
          </div>
          <div>
            <ImpactChip impact={incident.impact} /> <IncidentStatusChip status={incident.status} />
          </div>
        </div>
      ))}
    </div>

    <div class="card">
      <h2>Recently resolved</h2>
      {recentResolved.length === 0 && <p class="muted">No recently resolved incidents.</p>}
      {recentResolved.map((incident) => (
        <div class="incident-row">
          <div>
            <a class="incident-link" href={`/incidents/${incident.id}`}>
              {incident.title}
            </a>
            <div class="muted">Resolved {incident.resolved_at ? formatDateTime(incident.resolved_at) : ''}</div>
          </div>
          <ImpactChip impact={incident.impact} />
        </div>
      ))}
      <p class="muted" style={{ marginTop: '12px', marginBottom: 0 }}>
        <a href="/history">View full history →</a>
      </p>
    </div>
  </>
);
