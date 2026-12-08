CREATE OR REPLACE FUNCTION public.list_erp_administrators()
RETURNS TABLE (user_id uuid, email text, full_name text, granted_at timestamptz)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Somente administradores podem gerenciar administradores.' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT r.user_id, u.email::text, COALESCE(p.full_name, '')::text, r.created_at
    FROM public.user_roles r
    JOIN auth.users u ON u.id = r.user_id
    LEFT JOIN public.profiles p ON p.id = r.user_id
    WHERE r.role = 'admin'::public.app_role
    ORDER BY r.created_at, r.user_id;
END;
$$;
REVOKE ALL ON FUNCTION public.list_erp_administrators() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_erp_administrators() TO authenticated;

CREATE OR REPLACE FUNCTION public.add_erp_administrator(_email text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_id uuid;
  target_confirmed_at timestamptz;
  target_banned_until timestamptz;
  normalized_email text := lower(btrim(_email));
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Somente administradores podem gerenciar administradores.' USING ERRCODE = '42501';
  END IF;
  IF normalized_email IS NULL OR length(normalized_email) > 254 OR normalized_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN
    RAISE EXCEPTION 'Informe um e-mail válido.' USING ERRCODE = '22023';
  END IF;
  SELECT u.id, u.email_confirmed_at, u.banned_until
    INTO target_id, target_confirmed_at, target_banned_until
    FROM auth.users u
    WHERE lower(u.email) = normalized_email AND u.deleted_at IS NULL;
  IF target_id IS NULL THEN
    RAISE EXCEPTION 'Conta não encontrada. A pessoa precisa criar uma conta no site primeiro.' USING ERRCODE = '22023';
  END IF;
  IF target_confirmed_at IS NULL THEN
    RAISE EXCEPTION 'Esta conta precisa confirmar o e-mail antes de receber acesso administrativo.' USING ERRCODE = '22023';
  END IF;
  IF target_banned_until IS NOT NULL AND target_banned_until > now() THEN
    RAISE EXCEPTION 'Esta conta está bloqueada e não pode receber acesso administrativo.' USING ERRCODE = '22023';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(target_id::text, 0));
  IF EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = target_id AND r.role = 'admin'::public.app_role) THEN
    RETURN false;
  END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (target_id, 'admin'::public.app_role);
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.add_erp_administrator(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.add_erp_administrator(text) TO authenticated;