-- Example components for local development. Safe to apply in production too
-- (it's just starter data); remove/edit via the /admin view once real
-- components exist.

INSERT INTO components (id, name, description, status, position, created_at, updated_at) VALUES
  ('00000000-0000-4000-8000-000000000001', 'Website', 'Public marketing and status site', 'operational', 0, '2026-07-15T00:00:00.000Z', '2026-07-15T00:00:00.000Z'),
  ('00000000-0000-4000-8000-000000000002', 'API', 'Core REST API', 'operational', 1, '2026-07-15T00:00:00.000Z', '2026-07-15T00:00:00.000Z'),
  ('00000000-0000-4000-8000-000000000003', 'Dashboard', 'Customer-facing dashboard app', 'operational', 2, '2026-07-15T00:00:00.000Z', '2026-07-15T00:00:00.000Z');
