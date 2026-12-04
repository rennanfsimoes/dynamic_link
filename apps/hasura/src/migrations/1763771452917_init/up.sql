SET check_function_bodies = false;
CREATE FUNCTION public.set_current_timestamp_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  _new record;
BEGIN
  _new := NEW;
  _new."updated_at" = NOW();
  RETURN _new;
END;
$$;
CREATE TABLE public.api_key (
    id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    app_id integer NOT NULL,
    key text NOT NULL,
    description text NOT NULL,
    expires_at timestamp with time zone,
    revoked boolean DEFAULT false NOT NULL,
    scopes jsonb NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    deleted_at timestamp with time zone
);
CREATE SEQUENCE public.api_key_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.api_key_id_seq OWNED BY public.api_key.id;
CREATE TABLE public.app (
    id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    owner_user_id text NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    deleted_at timestamp with time zone
);
CREATE SEQUENCE public.app_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.app_id_seq OWNED BY public.app.id;
CREATE TABLE public.app_platform (
    id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    app_id integer NOT NULL,
    platform text NOT NULL,
    package_name text NOT NULL,
    android_sha256_cert_fingerprint text NOT NULL,
    ios_bundle_id text NOT NULL,
    apple_app_team_id text NOT NULL,
    dynamic_link_domain text,
    android_store_link text NOT NULL,
    ios_store_link text NOT NULL
);
CREATE SEQUENCE public.app_platform_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.app_platform_id_seq OWNED BY public.app_platform.id;
CREATE TABLE public.dynamic_link (
    id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    app_id integer NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    target_url text NOT NULL,
    platform_overrides jsonb,
    expiration timestamp with time zone,
    usage_limit integer
);
CREATE SEQUENCE public.dynamic_link_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.dynamic_link_id_seq OWNED BY public.dynamic_link.id;
CREATE TABLE public.link_event (
    id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    event_type text NOT NULL,
    platform text NOT NULL,
    ip inet NOT NULL,
    user_agent text NOT NULL,
    referer text,
    geo jsonb,
    dynamic_link_id integer NOT NULL
);
CREATE SEQUENCE public.link_event_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.link_event_id_seq OWNED BY public.link_event.id;
CREATE TABLE public.payment (
    id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    user_id text NOT NULL,
    stripe_invoice_id text NOT NULL,
    stripe_charge_id text NOT NULL,
    amount_cents integer NOT NULL,
    currency text NOT NULL,
    status text NOT NULL,
    raw jsonb NOT NULL
);
CREATE SEQUENCE public.payment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.payment_id_seq OWNED BY public.payment.id;
CREATE TABLE public.plan (
    id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    name text NOT NULL,
    monthly_cost_cents integer NOT NULL,
    currency text NOT NULL,
    max_apps integer NOT NULL,
    max_dynamic_links_per_month integer,
    features jsonb,
    is_public boolean DEFAULT true NOT NULL,
    slug text NOT NULL,
    deleted_at timestamp with time zone,
    "interval" text NOT NULL,
    stripe_price_id text NOT NULL
);
CREATE SEQUENCE public.plan_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.plan_id_seq OWNED BY public.plan.id;
CREATE TABLE public.stripe_customer (
    id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    stripe_customer_id text NOT NULL,
    email text NOT NULL,
    metadata jsonb,
    deleted_at timestamp with time zone,
    user_id text NOT NULL
);
CREATE SEQUENCE public.stripe_customer_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.stripe_customer_id_seq OWNED BY public.stripe_customer.id;
CREATE TABLE public.subscription (
    id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    user_id text NOT NULL,
    stripe_subscription_id text NOT NULL,
    plan_id integer NOT NULL,
    status text NOT NULL,
    current_period_start timestamp with time zone NOT NULL,
    current_period_end timestamp with time zone NOT NULL,
    canceled_at timestamp with time zone NOT NULL,
    cancel_at_period_end boolean DEFAULT false NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    raw jsonb NOT NULL,
    deleted_at timestamp with time zone
);
CREATE SEQUENCE public.subscription_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.subscription_id_seq OWNED BY public.subscription.id;
CREATE TABLE public."user" (
    id text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    email text NOT NULL,
    first_name text NOT NULL,
    last_name text NOT NULL,
    preferred_locale text NOT NULL,
    role text DEFAULT 'user'::text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    deleted_at timestamp with time zone
);
CREATE TABLE public.webhook_event (
    id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    source text NOT NULL,
    event_type text NOT NULL,
    payload jsonb NOT NULL,
    processed boolean DEFAULT false NOT NULL,
    processed_at timestamp with time zone
);
CREATE SEQUENCE public.webhook_event_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.webhook_event_id_seq OWNED BY public.webhook_event.id;
ALTER TABLE ONLY public.api_key ALTER COLUMN id SET DEFAULT nextval('public.api_key_id_seq'::regclass);
ALTER TABLE ONLY public.app ALTER COLUMN id SET DEFAULT nextval('public.app_id_seq'::regclass);
ALTER TABLE ONLY public.app_platform ALTER COLUMN id SET DEFAULT nextval('public.app_platform_id_seq'::regclass);
ALTER TABLE ONLY public.dynamic_link ALTER COLUMN id SET DEFAULT nextval('public.dynamic_link_id_seq'::regclass);
ALTER TABLE ONLY public.link_event ALTER COLUMN id SET DEFAULT nextval('public.link_event_id_seq'::regclass);
ALTER TABLE ONLY public.payment ALTER COLUMN id SET DEFAULT nextval('public.payment_id_seq'::regclass);
ALTER TABLE ONLY public.plan ALTER COLUMN id SET DEFAULT nextval('public.plan_id_seq'::regclass);
ALTER TABLE ONLY public.stripe_customer ALTER COLUMN id SET DEFAULT nextval('public.stripe_customer_id_seq'::regclass);
ALTER TABLE ONLY public.subscription ALTER COLUMN id SET DEFAULT nextval('public.subscription_id_seq'::regclass);
ALTER TABLE ONLY public.webhook_event ALTER COLUMN id SET DEFAULT nextval('public.webhook_event_id_seq'::regclass);
ALTER TABLE ONLY public.api_key
    ADD CONSTRAINT api_key_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.app
    ADD CONSTRAINT app_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.app_platform
    ADD CONSTRAINT app_platform_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.app
    ADD CONSTRAINT app_slug_key UNIQUE (slug);
ALTER TABLE ONLY public.dynamic_link
    ADD CONSTRAINT dynamic_link_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.link_event
    ADD CONSTRAINT link_event_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_stripe_charge_id_key UNIQUE (stripe_charge_id);
ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_stripe_invoice_id_key UNIQUE (stripe_invoice_id);
ALTER TABLE ONLY public.plan
    ADD CONSTRAINT plan_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.plan
    ADD CONSTRAINT plan_slug_key UNIQUE (slug);
ALTER TABLE ONLY public.plan
    ADD CONSTRAINT plan_stripe_price_id_key UNIQUE (stripe_price_id);
ALTER TABLE ONLY public.stripe_customer
    ADD CONSTRAINT stripe_customer_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.stripe_customer
    ADD CONSTRAINT stripe_customer_stripe_customer_id_key UNIQUE (stripe_customer_id);
ALTER TABLE ONLY public.subscription
    ADD CONSTRAINT subscription_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.subscription
    ADD CONSTRAINT subscription_stripe_subscription_id_key UNIQUE (stripe_subscription_id);
ALTER TABLE ONLY public."user"
    ADD CONSTRAINT user_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.webhook_event
    ADD CONSTRAINT webhook_event_pkey PRIMARY KEY (id);
CREATE TRIGGER set_public_api_key_updated_at BEFORE UPDATE ON public.api_key FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER set_public_app_platform_updated_at BEFORE UPDATE ON public.app_platform FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER set_public_app_updated_at BEFORE UPDATE ON public.app FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER set_public_dynamic_link_updated_at BEFORE UPDATE ON public.dynamic_link FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER set_public_plan_updated_at BEFORE UPDATE ON public.plan FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER set_public_stripe_customer_updated_at BEFORE UPDATE ON public.stripe_customer FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER set_public_subscription_updated_at BEFORE UPDATE ON public.subscription FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER set_public_user_updated_at BEFORE UPDATE ON public."user" FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
CREATE TRIGGER set_public_webhook_event_updated_at BEFORE UPDATE ON public.webhook_event FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();
ALTER TABLE ONLY public.api_key
    ADD CONSTRAINT api_key_app_id_fkey FOREIGN KEY (app_id) REFERENCES public.app(id) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE ONLY public.app
    ADD CONSTRAINT app_owner_user_id_fkey FOREIGN KEY (owner_user_id) REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE SET NULL;
ALTER TABLE ONLY public.app_platform
    ADD CONSTRAINT app_platform_app_id_fkey FOREIGN KEY (app_id) REFERENCES public.app(id) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE ONLY public.dynamic_link
    ADD CONSTRAINT dynamic_link_app_id_fkey FOREIGN KEY (app_id) REFERENCES public.app(id) ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE ONLY public.link_event
    ADD CONSTRAINT link_event_dynamic_link_id_fkey FOREIGN KEY (dynamic_link_id) REFERENCES public.dynamic_link(id) ON UPDATE CASCADE ON DELETE SET NULL;
ALTER TABLE ONLY public.payment
    ADD CONSTRAINT payment_user_id_fkey FOREIGN KEY (user_id) REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE SET NULL;
ALTER TABLE ONLY public.stripe_customer
    ADD CONSTRAINT stripe_customer_user_id_fkey FOREIGN KEY (user_id) REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE SET NULL;
ALTER TABLE ONLY public.subscription
    ADD CONSTRAINT subscription_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES public.plan(id) ON UPDATE CASCADE ON DELETE SET NULL;
ALTER TABLE ONLY public.subscription
    ADD CONSTRAINT subscription_user_id_fkey FOREIGN KEY (user_id) REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE SET NULL;
