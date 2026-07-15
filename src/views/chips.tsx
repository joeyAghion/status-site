import type { FC } from 'hono/jsx';
import type { ComponentStatus, IncidentImpact, IncidentStatus } from '../types';
import { COMPONENT_STATUS_COLOR, COMPONENT_STATUS_LABEL, INCIDENT_IMPACT_COLOR, INCIDENT_IMPACT_LABEL, INCIDENT_STATUS_LABEL } from '../status';

export const ComponentStatusChip: FC<{ status: ComponentStatus }> = ({ status }) => (
  <span class="chip" style={{ background: COMPONENT_STATUS_COLOR[status] }}>
    {COMPONENT_STATUS_LABEL[status]}
  </span>
);

export const ImpactChip: FC<{ impact: IncidentImpact }> = ({ impact }) => (
  <span class="chip" style={{ background: INCIDENT_IMPACT_COLOR[impact] }}>
    {INCIDENT_IMPACT_LABEL[impact]}
  </span>
);

export const IncidentStatusChip: FC<{ status: IncidentStatus }> = ({ status }) => (
  <span class="chip" style={{ background: status === 'resolved' ? '#2fac66' : '#4a90d9' }}>
    {INCIDENT_STATUS_LABEL[status]}
  </span>
);
