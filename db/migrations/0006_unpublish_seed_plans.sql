-- Strip seed marketing fees/benefits and keep unpublished.
-- Public pages only render plans with meta.published = true (admin-managed).
UPDATE type_definition
SET meta = (
  COALESCE(meta, '{}'::jsonb)
  || '{"published":false,"show_price":false,"amount_nad":"0.00","who":"","benefits":[],"featured":false}'::jsonb
)
WHERE domain = 'membership_plan'
  AND org_id = 'a0000000-0000-4000-8000-000000000001'
  AND code IN (
    'associate_student',
    'associate_standard',
    'corporate_startup',
    'corporate_standard'
  )
  AND deleted_at IS NULL;
