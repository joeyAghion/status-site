import type { FC } from 'hono/jsx';
import type { Component, IncidentWithDetails } from '../../types';
import {
  COMPONENT_STATUSES,
  COMPONENT_STATUS_LABEL,
  INCIDENT_IMPACTS,
  INCIDENT_IMPACT_LABEL,
  INCIDENT_STATUSES,
  INCIDENT_STATUS_LABEL,
} from '../../status';
import { formatDateTime } from '../../format';
import { ImpactChip, IncidentStatusChip } from '../chips';

export const ManageIncident: FC<{ incident: IncidentWithDetails; components: Component[] }> = ({
  incident,
  components,
}) => {
  const affectedIds = new Set(incident.components.map((c) => c.id));

  return (
    <>
      <div class="card">
        <h1>{incident.title}</h1>
        <p>
          <ImpactChip impact={incident.impact} /> <IncidentStatusChip status={incident.status} />
        </p>
        <p class="muted">
          Affects: {incident.components.map((c) => c.name).join(', ') || 'No components'}
        </p>
      </div>

      <div class="card">
        <h2>Post an update</h2>
        <form method="post" action={`/admin/incidents/${incident.id}/updates`}>
          <label for="status">Status</label>
          <select id="status" name="status">
            {INCIDENT_STATUSES.map((status) => (
              <option value={status} selected={status === incident.status}>
                {INCIDENT_STATUS_LABEL[status]}
              </option>
            ))}
          </select>

          <label for="impact">Impact</label>
          <select id="impact" name="impact">
            {INCIDENT_IMPACTS.map((impact) => (
              <option value={impact} selected={impact === incident.impact}>
                {INCIDENT_IMPACT_LABEL[impact]}
              </option>
            ))}
          </select>

          <label for="body">Message</label>
          <textarea id="body" name="body" rows={4} required></textarea>

          <fieldset>
            <legend>Affected components</legend>
            <p class="muted" style={{ marginTop: 0 }}>
              Check a component to mark it as affected, and set the status it should show while
              this incident is active. Unchecking a component here only removes it from this
              incident — it does not change its status.
            </p>
            {components.map((c) => (
              <div class="checkbox-row">
                <input
                  type="checkbox"
                  id={`component-${c.id}`}
                  name="componentIds"
                  value={c.id}
                  checked={affectedIds.has(c.id)}
                />
                <label for={`component-${c.id}`} style={{ margin: 0, flex: 1 }}>
                  {c.name}
                </label>
                <select
                  name={`componentStatus-${c.id}`}
                  style={{ display: 'inline-block', width: 'auto', marginBottom: 0 }}
                >
                  {COMPONENT_STATUSES.map((status) => (
                    <option value={status} selected={status === c.status}>
                      {COMPONENT_STATUS_LABEL[status]}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </fieldset>

          <button type="submit">Post update</button>
        </form>
      </div>

      <div class="card">
        <h2>Timeline</h2>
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
};
