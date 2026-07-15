import type { FC } from 'hono/jsx';
import type { Component } from '../../types';
import {
  COMPONENT_STATUSES,
  COMPONENT_STATUS_LABEL,
  INCIDENT_IMPACTS,
  INCIDENT_IMPACT_LABEL,
  INCIDENT_STATUSES,
  INCIDENT_STATUS_LABEL,
} from '../../status';

export const NewIncident: FC<{ components: Component[] }> = ({ components }) => (
  <div class="card">
    <h1>New incident</h1>
    <form method="post" action="/admin/incidents">
      <label for="title">Title</label>
      <input type="text" id="title" name="title" required />

      <label for="impact">Impact</label>
      <select id="impact" name="impact">
        {INCIDENT_IMPACTS.map((impact) => (
          <option value={impact} selected={impact === 'minor'}>
            {INCIDENT_IMPACT_LABEL[impact]}
          </option>
        ))}
      </select>

      <label for="status">Initial status</label>
      <select id="status" name="status">
        {INCIDENT_STATUSES.map((status) => (
          <option value={status} selected={status === 'investigating'}>
            {INCIDENT_STATUS_LABEL[status]}
          </option>
        ))}
      </select>

      <label for="body">Initial update message</label>
      <textarea id="body" name="body" rows={4} required></textarea>

      <fieldset>
        <legend>Affected components</legend>
        <p class="muted" style={{ marginTop: 0 }}>
          Check a component to mark it as affected, and set the status it should show while this
          incident is active.
        </p>
        {components.map((c) => (
          <div class="checkbox-row">
            <input type="checkbox" id={`component-${c.id}`} name="componentIds" value={c.id} />
            <label for={`component-${c.id}`} style={{ margin: 0, flex: 1 }}>
              {c.name}
            </label>
            <select name={`componentStatus-${c.id}`} style={{ display: 'inline-block', width: 'auto', marginBottom: 0 }}>
              {COMPONENT_STATUSES.map((status) => (
                <option value={status} selected={status === 'degraded_performance'}>
                  {COMPONENT_STATUS_LABEL[status]}
                </option>
              ))}
            </select>
          </div>
        ))}
      </fieldset>

      <button type="submit">Create incident</button>
    </form>
  </div>
);
