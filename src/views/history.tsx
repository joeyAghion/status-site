import type { FC } from 'hono/jsx';
import type { IncidentWithDetails } from '../types';
import { formatDateTime } from '../format';
import { ImpactChip, IncidentStatusChip } from './chips';

export const History: FC<{
  incidents: IncidentWithDetails[];
  page: number;
  totalPages: number;
}> = ({ incidents, page, totalPages }) => (
  <div class="card">
    <h1>Incident history</h1>
    {incidents.length === 0 && <p class="muted">No incidents recorded yet.</p>}
    {incidents.map((incident) => (
      <div class="incident-row">
        <div>
          <a class="incident-link" href={`/incidents/${incident.id}`}>
            {incident.title}
          </a>
          <div class="muted">{formatDateTime(incident.created_at)}</div>
        </div>
        <div>
          <ImpactChip impact={incident.impact} /> <IncidentStatusChip status={incident.status} />
        </div>
      </div>
    ))}

    {totalPages > 1 && (
      <p class="muted" style={{ marginTop: '16px' }}>
        Page {page} of {totalPages}
        {page > 1 && (
          <>
            {' · '}
            <a href={`/history?page=${page - 1}`}>Previous</a>
          </>
        )}
        {page < totalPages && (
          <>
            {' · '}
            <a href={`/history?page=${page + 1}`}>Next</a>
          </>
        )}
      </p>
    )}
  </div>
);
