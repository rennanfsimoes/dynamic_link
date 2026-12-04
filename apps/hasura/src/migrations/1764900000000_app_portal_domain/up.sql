ALTER TABLE public.app
    ADD COLUMN dynamic_link_domain text;

UPDATE public.app AS app
SET dynamic_link_domain = platform.dynamic_link_domain
FROM (
    SELECT DISTINCT ON (app_id) app_id, dynamic_link_domain
    FROM public.app_platform
    WHERE dynamic_link_domain IS NOT NULL
      AND btrim(dynamic_link_domain) <> ''
    ORDER BY app_id, updated_at DESC
) AS platform
WHERE app.id = platform.app_id;

ALTER TABLE public.app_platform
    DROP COLUMN dynamic_link_domain;
