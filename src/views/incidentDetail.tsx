import type { FC } from 'hono/jsx';
import type { IncidentWithDetails } from '../types';
import { formatDateTime } from '../format';
import { ImpactChip, IncidentStatusChip } from './chips';

export const IncidentDetail: FC<{ incident: IncidentWithDetails }> = ({ incident }) => (
  <>
    <div class="card">
      <h1>{incident.title}</h1>
      <p>
        <ImpactChip impact={incident.impact} /> <IncidentStatusChip status={incident.status} />
      </p>
      <p class="muted">
        Affects: {incident.components.map((c) => c.name).join(', ') || 'No components'}
      </p>
      <p class="muted">
        Started {formatDateTime(incident.created_at)}
        {incident.resolved_at && <> · Resolved {formatDateTime(incident.resolved_at)}</>}
      </p>
    </div>

    <div class="card">
      <h2>Updates</h2>
      {incident.updates.map((update) => (
        <div class="timeline-item">
          <p>
            <IncidentStatusChip status={update.status} /> <span class="muted">{formatDateTime(update.created_at)}</span>
          </p>
          <p>{update.body}</p>
        </div>
      ))}
    </div>
  </>
);
