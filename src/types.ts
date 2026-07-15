export type ComponentStatus =
  | 'operational'
  | 'degraded_performance'
  | 'partial_outage'
  | 'major_outage'
  | 'under_maintenance';

export type IncidentStatus = 'investigating' | 'identified' | 'monitoring' | 'resolved';

export type IncidentImpact = 'none' | 'minor' | 'major' | 'critical';

export interface Component {
  id: string;
  name: string;
  description: string;
  status: ComponentStatus;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface Incident {
  id: string;
  title: string;
  status: IncidentStatus;
  impact: IncidentImpact;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}

export interface IncidentUpdate {
  id: string;
  incident_id: string;
  status: IncidentStatus;
  body: string;
  created_at: string;
}

export interface IncidentWithDetails extends Incident {
  components: Component[];
  updates: IncidentUpdate[];
}

export interface Env {
  DB: D1Database;
}
