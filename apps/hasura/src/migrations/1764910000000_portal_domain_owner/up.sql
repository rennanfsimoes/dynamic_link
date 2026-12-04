CREATE OR REPLACE FUNCTION public.normalize_portal_domain(value text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT NULLIF(
    split_part(
      regexp_replace(
        regexp_replace(
          regexp_replace(lower(btrim(COALESCE(value, ''))), '^https?://', ''),
          '/.*$',
          ''
        ),
        ':(80|443)$',
        ''
      ),
      ':',
      1
    ),
    ''
  );
$$;

CREATE OR REPLACE FUNCTION public.assert_portal_domain_owner()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  normalized text;
BEGIN
  normalized := public.normalize_portal_domain(NEW.dynamic_link_domain);
  NEW.dynamic_link_domain := normalized;

  IF normalized IS NULL THEN
    RETURN NEW;
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext(normalized));

  IF EXISTS (
    SELECT 1
    FROM public.app
    WHERE deleted_at IS NULL
      AND id IS DISTINCT FROM NEW.id
      AND owner_user_id IS DISTINCT FROM NEW.owner_user_id
      AND public.normalize_portal_domain(dynamic_link_domain) = normalized
  ) THEN
    RAISE EXCEPTION 'Este domínio já está em uso por outro usuário.'
      USING ERRCODE = 'unique_violation';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS assert_portal_domain_owner ON public.app;

CREATE TRIGGER assert_portal_domain_owner
  BEFORE INSERT OR UPDATE OF dynamic_link_domain, owner_user_id
  ON public.app
  FOR EACH ROW
  EXECUTE FUNCTION public.assert_portal_domain_owner();
