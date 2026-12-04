-- Migration to ensure subscription table is ready
-- Note: user_plan table doesn't exist in the schema, so no data migration needed
-- This migration ensures subscription table has proper defaults for canceled_at

-- Make canceled_at nullable if it's currently NOT NULL (check first)
DO $$
BEGIN
    -- Check if canceled_at is NOT NULL and make it nullable
    IF EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'subscription' 
        AND column_name = 'canceled_at' 
        AND is_nullable = 'NO'
    ) THEN
        ALTER TABLE public.subscription ALTER COLUMN canceled_at DROP NOT NULL;
    END IF;
END $$;

