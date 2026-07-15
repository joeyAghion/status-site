import type {
  Component,
  ComponentStatus,
  Incident,
  IncidentImpact,
  IncidentStatus,
  IncidentUpdate,
  IncidentWithDetails,
} from './types';

function now(): string {
  return new Date().toISOString();
}

// ---- Components ----------------------------------------------------------

export async function listComponents(db: D1Database): Promise<Component[]> {
  const { results } = await db
    .prepare('SELECT * FROM components ORDER BY position ASC, name ASC')
    .all<Component>();
  return results;
}

export async function getComponent(db: D1Database, id: string): Promise<Component | null> {
  return db.prepare('SELECT * FROM components WHERE id = ?').bind(id).first<Component>();
}

export async function createComponent(
  db: D1Database,
  input: { name: string; description: string }
): Promise<Component> {
  const id = crypto.randomUUID();
  const timestamp = now();
  const { results } = await db
    .prepare('SELECT COALESCE(MAX(position), -1) + 1 AS next FROM components')
    .all<{ next: number }>();
  const position = results[0]?.next ?? 0;
  await db
    .prepare(
      `INSERT INTO components (id, name, description, status, position, created_at, updated_at)
       VALUES (?, ?, ?, 'operational', ?, ?, ?)`
    )
    .bind(id, input.name, input.description, position, timestamp, timestamp)
    .run();
  return { id, name: input.name, description: input.description, status: 'operational', position, created_at: timestamp, updated_at: timestamp };
}

export async function updateComponentStatus(
  db: D1Database,
  id: string,
  status: ComponentStatus
): Promise<void> {
  await db
    .prepare('UPDATE components SET status = ?, updated_at = ? WHERE id = ?')
    .bind(status, now(), id)
    .run();
}

export async function updateComponentDetails(
  db: D1Database,
  id: string,
  input: { name: string; description: string }
): Promise<void> {
  await db
    .prepare('UPDATE components SET name = ?, description = ?, updated_at = ? WHERE id = ?')
    .bind(input.name, input.description, now(), id)
    .run();
}

export async function deleteComponent(db: D1Database, id: string): Promise<void> {
  // Explicit delete of join rows rather than relying on ON DELETE CASCADE,
  // since D1's foreign-key enforcement is applied per-statement/batch.
  await db.batch([
    db.prepare('DELETE FROM incident_components WHERE component_id = ?').bind(id),
    db.prepare('DELETE FROM components WHERE id = ?').bind(id),
  ]);
}

// ---- Incidents -------------------------------------------------------------

async function attachComponentsAndUpdates(
  db: D1Database,
  incidents: Incident[]
): Promise<IncidentWithDetails[]> {
  if (incidents.length === 0) return [];
  const ids = incidents.map((i) => i.id);
  const placeholders = ids.map(() => '?').join(',');

  const { results: componentRows } = await db
    .prepare(
      `SELECT ic.incident_id AS incident_id, c.*
       FROM incident_components ic
       JOIN components c ON c.id = ic.component_id
       WHERE ic.incident_id IN (${placeholders})
       ORDER BY c.position ASC, c.name ASC`
    )
    .bind(...ids)
    .all<Component & { incident_id: string }>();

  const { results: updateRows } = await db
    .prepare(
      `SELECT * FROM incident_updates WHERE incident_id IN (${placeholders}) ORDER BY created_at DESC`
    )
    .bind(...ids)
    .all<IncidentUpdate>();

  const componentsByIncident = new Map<string, Component[]>();
  for (const row of componentRows) {
    const { incident_id, ...component } = row;
    const list = componentsByIncident.get(incident_id) ?? [];
    list.push(component);
    componentsByIncident.set(incident_id, list);
  }

  const updatesByIncident = new Map<string, IncidentUpdate[]>();
  for (const update of updateRows) {
    const list = updatesByIncident.get(update.incident_id) ?? [];
    list.push(update);
    updatesByIncident.set(update.incident_id, list);
  }

  return incidents.map((incident) => ({
    ...incident,
    components: componentsByIncident.get(incident.id) ?? [],
    updates: updatesByIncident.get(incident.id) ?? [],
  }));
}

export async function listActiveIncidents(db: D1Database): Promise<IncidentWithDetails[]> {
  const { results } = await db
    .prepare('SELECT * FROM incidents WHERE resolved_at IS NULL ORDER BY created_at DESC')
    .all<Incident>();
  return attachComponentsAndUpdates(db, results);
}

export async function listRecentResolvedIncidents(
  db: D1Database,
  limit: number
): Promise<IncidentWithDetails[]> {
  const { results } = await db
    .prepare('SELECT * FROM incidents WHERE resolved_at IS NOT NULL ORDER BY resolved_at DESC LIMIT ?')
    .bind(limit)
    .all<Incident>();
  return attachComponentsAndUpdates(db, results);
}

export async function listIncidentsPage(
  db: D1Database,
  page: number,
  pageSize: number
): Promise<{ incidents: IncidentWithDetails[]; total: number }> {
  const offset = (page - 1) * pageSize;
  const { results } = await db
    .prepare('SELECT * FROM incidents ORDER BY created_at DESC LIMIT ? OFFSET ?')
    .bind(pageSize, offset)
    .all<Incident>();
  const countRow = await db.prepare('SELECT COUNT(*) AS total FROM incidents').first<{ total: number }>();
  const incidents = await attachComponentsAndUpdates(db, results);
  return { incidents, total: countRow?.total ?? 0 };
}

export async function listAllIncidentsForAdmin(db: D1Database): Promise<Incident[]> {
  const { results } = await db.prepare('SELECT * FROM incidents ORDER BY created_at DESC').all<Incident>();
  return results;
}

export async function getIncidentWithDetails(
  db: D1Database,
  id: string
): Promise<IncidentWithDetails | null> {
  const incident = await db.prepare('SELECT * FROM incidents WHERE id = ?').bind(id).first<Incident>();
  if (!incident) return null;
  const [details] = await attachComponentsAndUpdates(db, [incident]);
  return details;
}

export async function createIncident(
  db: D1Database,
  input: {
    title: string;
    impact: IncidentImpact;
    status: IncidentStatus;
    body: string;
    componentIds: string[];
  }
): Promise<Incident> {
  const id = crypto.randomUUID();
  const updateId = crypto.randomUUID();
  const timestamp = now();
  const resolvedAt = input.status === 'resolved' ? timestamp : null;

  const statements = [
    db
      .prepare(
        `INSERT INTO incidents (id, title, status, impact, created_at, updated_at, resolved_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(id, input.title, input.status, input.impact, timestamp, timestamp, resolvedAt),
    db
      .prepare(
        `INSERT INTO incident_updates (id, incident_id, status, body, created_at) VALUES (?, ?, ?, ?, ?)`
      )
      .bind(updateId, id, input.status, input.body, timestamp),
    ...input.componentIds.map((componentId) =>
      db
        .prepare('INSERT INTO incident_components (incident_id, component_id) VALUES (?, ?)')
        .bind(id, componentId)
    ),
  ];

  await db.batch(statements);

  return {
    id,
    title: input.title,
    status: input.status,
    impact: input.impact,
    created_at: timestamp,
    updated_at: timestamp,
    resolved_at: resolvedAt,
  };
}

export async function addIncidentUpdate(
  db: D1Database,
  incidentId: string,
  input: { status: IncidentStatus; body: string; impact: IncidentImpact; componentIds: string[] }
): Promise<void> {
  const timestamp = now();
  const resolvedAt = input.status === 'resolved' ? timestamp : null;

  await db.batch([
    db
      .prepare('INSERT INTO incident_updates (id, incident_id, status, body, created_at) VALUES (?, ?, ?, ?, ?)')
      .bind(crypto.randomUUID(), incidentId, input.status, input.body, timestamp),
    db
      .prepare('UPDATE incidents SET status = ?, impact = ?, updated_at = ?, resolved_at = ? WHERE id = ?')
      .bind(input.status, input.impact, timestamp, resolvedAt, incidentId),
    db.prepare('DELETE FROM incident_components WHERE incident_id = ?').bind(incidentId),
    ...input.componentIds.map((componentId) =>
      db
        .prepare('INSERT INTO incident_components (incident_id, component_id) VALUES (?, ?)')
        .bind(incidentId, componentId)
    ),
  ]);
}
