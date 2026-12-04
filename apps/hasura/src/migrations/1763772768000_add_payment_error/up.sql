CREATE TABLE public.payment_error (
    id integer NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    user_id text NOT NULL,
    stripe_session_id text,
    error_message text NOT NULL,
    error_code text,
    metadata jsonb
);

CREATE SEQUENCE public.payment_error_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE public.payment_error_id_seq OWNED BY public.payment_error.id;
ALTER TABLE ONLY public.payment_error ALTER COLUMN id SET DEFAULT nextval('public.payment_error_id_seq'::regclass);

ALTER TABLE ONLY public.payment_error
    ADD CONSTRAINT payment_error_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.payment_error
    ADD CONSTRAINT payment_error_user_id_fkey FOREIGN KEY (user_id) REFERENCES public."user"(id) ON UPDATE CASCADE ON DELETE SET NULL;

CREATE TRIGGER set_public_payment_error_updated_at BEFORE UPDATE ON public.payment_error FOR EACH ROW EXECUTE FUNCTION public.set_current_timestamp_updated_at();

