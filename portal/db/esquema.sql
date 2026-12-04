BEGIN;

CREATE TABLE IF NOT EXISTS public.equipos (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    codigo varchar(24) NOT NULL UNIQUE CHECK (codigo ~ '^[A-Z0-9-]{2,24}$'),
    nombre varchar(100) NOT NULL CHECK (length(btrim(nombre)) > 0),
    categoria varchar(60) NOT NULL CHECK (length(btrim(categoria)) > 0)
);

CREATE TABLE IF NOT EXISTS public.prestamos (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    equipo_id integer NOT NULL REFERENCES public.equipos(id),
    solicitante_codigo varchar(32) NOT NULL CHECK (solicitante_codigo ~ '^[A-Z0-9-]{2,32}$'),
    prestado_en date NOT NULL,
    devolucion_prevista date NOT NULL CHECK (devolucion_prevista >= prestado_en)
);

COMMIT;
