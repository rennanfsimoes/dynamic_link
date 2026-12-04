CREATE TABLE IF NOT EXISTS public.user_plan_stripe_session (
    id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    user_id text NOT NULL,
    plan_id integer NOT NULL,
    stripe_session_id text NOT NULL
);

CREATE SEQUENCE IF NOT EXISTS public.user_plan_stripe_session_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.user_plan_stripe_session_id_seq OWNED BY public.user_plan_stripe_session.id;
ALTER TABLE ONLY public.user_plan_stripe_session ALTER COLUMN id SET DEFAULT nextval('public.user_plan_stripe_session_id_seq'::regclass);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'user_plan_stripe_session_pkey'
    ) THEN
        ALTER TABLE ONLY public.user_plan_stripe_session
            ADD CONSTRAINT user_plan_stripe_session_pkey PRIMARY KEY (id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'user_plan_stripe_session_stripe_session_id_key'
    ) THEN
        ALTER TABLE ONLY public.user_plan_stripe_session
            ADD CONSTRAINT user_plan_stripe_session_stripe_session_id_key UNIQUE (stripe_session_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'user_plan_stripe_session_user_id_fkey'
    ) THEN
        ALTER TABLE ONLY public.user_plan_stripe_session
            ADD CONSTRAINT user_plan_stripe_session_user_id_fkey FOREIGN KEY (user_id) REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'user_plan_stripe_session_plan_id_fkey'
    ) THEN
        ALTER TABLE ONLY public.user_plan_stripe_session
            ADD CONSTRAINT user_plan_stripe_session_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES public.plan(id) ON UPDATE CASCADE ON DELETE RESTRICT;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_trigger
        WHERE tgname = 'set_public_user_plan_stripe_session_updated_at'
          AND tgrelid = 'public.user_plan_stripe_session'::regclass
    ) THEN
        CREATE TRIGGER set_public_user_plan_stripe_session_updated_at
            BEFORE UPDATE ON public.user_plan_stripe_session
            FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS link_event_recovery_idx
    ON public.link_event (ip, user_agent, created_at DESC);

INSERT INTO public.plan (
    name,
    monthly_cost_cents,
    currency,
    max_apps,
    max_dynamic_links_per_month,
    features,
    is_public,
    slug,
    "interval",
    stripe_price_id
)
SELECT
    'Dynamic Link',
    4900,
    'brl',
    5,
    1000,
    '{"label":"Plano único"}'::jsonb,
    true,
    'dynamic-link',
    'month',
    'price_replace_in_stripe'
WHERE NOT EXISTS (
    SELECT 1 FROM public.plan WHERE deleted_at IS NULL
);
