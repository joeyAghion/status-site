import type { ComponentStatus, IncidentStatus, IncidentImpact } from './types';

export const COMPONENT_STATUSES: ComponentStatus[] = [
  'operational',
  'degraded_performance',
  'partial_outage',
  'major_outage',
  'under_maintenance',
];

export const INCIDENT_STATUSES: IncidentStatus[] = [
  'investigating',
  'identified',
  'monitoring',
  'resolved',
];

export const INCIDENT_IMPACTS: IncidentImpact[] = ['none', 'minor', 'major', 'critical'];

export const COMPONENT_STATUS_LABEL: Record<ComponentStatus, string> = {
  operational: 'Operational',
  degraded_performance: 'Degraded Performance',
  partial_outage: 'Partial Outage',
  major_outage: 'Major Outage',
  under_maintenance: 'Under Maintenance',
};

export const COMPONENT_STATUS_COLOR: Record<ComponentStatus, string> = {
  operational: '#2fac66',
  degraded_performance: '#f4c542',
  partial_outage: '#e8862f',
  major_outage: '#d63b3b',
  under_maintenance: '#4a90d9',
};

export const INCIDENT_STATUS_LABEL: Record<IncidentStatus, string> = {
  investigating: 'Investigating',
  identified: 'Identified',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
};

export const INCIDENT_IMPACT_LABEL: Record<IncidentImpact, string> = {
  none: 'None',
  minor: 'Minor',
  major: 'Major',
  critical: 'Critical',
};

export const INCIDENT_IMPACT_COLOR: Record<IncidentImpact, string> = {
  none: '#8a94a6',
  minor: '#f4c542',
  major: '#e8862f',
  critical: '#d63b3b',
};

// Worst-first ranking used to derive the overall banner status from every
// component's current status.
const COMPONENT_STATUS_SEVERITY: Record<ComponentStatus, number> = {
  major_outage: 4,
  partial_outage: 3,
  degraded_performance: 2,
  under_maintenance: 1,
  operational: 0,
};

export interface OverallStatus {
  status: ComponentStatus;
  label: string;
  color: string;
}

export function deriveOverallStatus(componentStatuses: ComponentStatus[]): OverallStatus {
  let worst: ComponentStatus = 'operational';
  for (const status of componentStatuses) {
    if (COMPONENT_STATUS_SEVERITY[status] > COMPONENT_STATUS_SEVERITY[worst]) {
      worst = status;
    }
  }
  const label = worst === 'operational' ? 'All Systems Operational' : COMPONENT_STATUS_LABEL[worst];
  return { status: worst, label, color: COMPONENT_STATUS_COLOR[worst] };
}
