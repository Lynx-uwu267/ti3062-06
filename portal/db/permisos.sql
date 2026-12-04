BEGIN;

REVOKE CONNECT, TEMPORARY ON DATABASE ti3062_06 FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT CONNECT ON DATABASE ti3062_06 TO svc_prestamos06;
GRANT USAGE ON SCHEMA public TO svc_prestamos06;
GRANT SELECT, INSERT ON public.equipos, public.prestamos TO svc_prestamos06;
GRANT USAGE ON SEQUENCE public.equipos_id_seq, public.prestamos_id_seq TO svc_prestamos06;

COMMIT;
