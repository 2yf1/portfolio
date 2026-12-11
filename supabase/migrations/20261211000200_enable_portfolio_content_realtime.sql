-- Publish the existing single source-of-truth row to Supabase Realtime.
-- This is additive: it does not alter or remove portfolio content.
ALTER PUBLICATION supabase_realtime ADD TABLE public.portfolio_content;
