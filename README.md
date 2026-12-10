# TI3062-06 · Proyecto integrador de seguridad cloud y redes

- **Autor del proyecto** — Maximiliano Luis Aníbal Correa Castillo
- **Tema** — Préstamos de equipos de laboratorio
- **Sitio publicado** — [ti3062-06.pages.dev](https://ti3062-06.pages.dev)
- **Portal en AWS Academy** — [web-06 por HTTPS](https://54.208.184.186/) · IPv4 elástica verificada el 10 de diciembre de 2026
- **Repositorio público** — [Lynx-uwu267/ti3062-06](https://github.com/Lynx-uwu267/ti3062-06)
- **Archivo de datos** — [`data/proyecto-06.json`](data/proyecto-06.json)

El asistente de la Evaluación 4 registra la planificación, los requerimientos, el análisis cloud, los controles NIST, la implementación y el cierre. Genera y descarga el informe PDF desde el proyecto guardado en el navegador. El portal de préstamos registra equipos y préstamos en PostgreSQL y consulta su historial.

[Plan previo de la Evaluación 4](./Plan%20previo%20Evaluacion%204%20TI3062-06.md)

[Revisión de los 24 indicadores de la rúbrica](./Rubrica%20TI3062-06.md)

## Abrir y usar el sistema

1. En Windows, abre **Iniciar TI3062-06.cmd**. Si Node.js no está en `PATH`, guarda la ruta completa de `node.exe` en `.local/node-path.txt`, en una línea y sin comillas. También puedes ejecutar `node scripts/serve.mjs` y abrir `http://127.0.0.1:8060/` en Brave. Mantén abierta la consola del servidor mientras lo usas.
2. Revisa la portada y abre los módulos de la izquierda. Usa **Editar** o **Añadir** y guarda cada registro. Indica el área de cada entrada de implementación. Identifica el entorno de cada captura y vincúlala por ID a una tarea o a un control. Para P1–P8, indica la fecha de ejecución y enlaza las capturas correspondientes de AWS Academy.
3. Usa **Exportar JSON** para respaldar el proyecto completo. **Importar JSON** restaura el proyecto desde un respaldo y reemplaza el contenido guardado en ese mismo origen del navegador. El sitio carga el JSON versionado al abrirse en un navegador sin datos locales. Si el navegador ya guardó el borrador, importa el JSON vigente para actualizarlo.
4. Abre **Documento** para revisar los ocho apartados de la pauta. Usa **Generar PDF** para descargar la portada, el índice navegable, el cronograma y las siete secciones con sus capturas. El documento se marca como borrador mientras falten datos de entrega. Para ensayar la defensa, edita un campo, guárdalo y comprueba el cambio en un segundo PDF.

Los datos de un sitio local y los de Cloudflare Pages se guardan por separado en IndexedDB. La primera apertura conserva la lectura de los registros guardados por la versión anterior. Transfiere el proyecto entre orígenes usando el JSON. La aplicación utiliza HTML, CSS y módulos JavaScript. jsPDF 4.2.1 se sirve desde el proyecto con su licencia MIT.

## Abrir el portal de préstamos

1. Instala las dependencias una vez con `pnpm install --frozen-lockfile`.
2. Abre **Iniciar Prestamos TI3062-06.cmd** o ejecuta `pnpm portal:local` y visita `http://127.0.0.1:8061/`.
3. En **Alta de equipo**, guarda un equipo con un código como `EQ-006`. En **Nuevo préstamo**, selecciona ese equipo, escribe un código ficticio de solicitante e indica las fechas. Verifica el resultado en **Historial de préstamos**.

El entorno local usa [PGlite](https://pglite.dev/docs/) con almacenamiento persistente en `.local/prestamos-db`. Para `web-06`, `pnpm portal:start` usa un servidor PostgreSQL mediante `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` y `PGPASSWORD`. En AWS, `PGSSLROOTCERT` valida la CA privada de PostgreSQL y `TI3062_WRITE_TOKEN` protege las operaciones de alta. Configura las credenciales fuera del repositorio. La consulta queda abierta para datos ficticios. Para escribir en el portal público, despliega **Acceso para registrar equipos y préstamos** e ingresa la clave de operador. El servicio HTTP de Express escucha en `127.0.0.1:8061` por defecto y se publica por medio del proxy HTTPS de `web-06`.

En `bd-06`, crear `ti3062_06` y la cuenta de servicio `svc_prestamos06` con un usuario administrativo. Aplicar [`esquema.sql`](portal/db/esquema.sql) y [`permisos.sql`](portal/db/permisos.sql) en esa base. Aplicar [`tls-postgresql.sh`](infra/tls-postgresql.sh) con un certificado de servidor para 10.6.2.10 y la CA privada. El script exige `hostssl` desde web-06 y niega a la cuenta los demás orígenes y bases. Instalar solo el certificado público de la CA en web-06 para verificar la conexión. La aplicación usa [consultas parametrizadas](https://node-postgres.com/features/queries).

## Cómo se integran las unidades

| Unidad | Contenido para aplicar en la Evaluación 4 | Dónde se registra |
| --- | --- | --- |
| [1 · Fundamentos](https://aai.inacap.cl/course/section.php?id=253436) | Inventario de activos, amenazas, vulnerabilidades, probabilidad por impacto, CIA, selección de controles y mejora continua. Se aplica al equipo, al historial de préstamos y a sus respaldos. | Problemática, RF/RNF y análisis de riesgos |
| [2 · Seguridad cloud](https://aai.inacap.cl/course/section.php?id=253437) | Comparación de plataformas, identidades y roles con privilegios mínimos, MFA, protección de datos, auditoría y revisión de registros. La pauta específica ubica los controles compensatorios en Ubuntu Server. | Alternativas, controles NIST, bitácora y validación |
| [3 · Infraestructura de red](https://aai.inacap.cl/course/section.php?id=253438) | Segmentación, reglas de frontera, accesos permitidos y denegados, trazabilidad, clasificación de hallazgos y continuidad. | Topología, controles, pruebas y evaluación final |

La [Unidad 4 en el AAI](https://aai.inacap.cl/course/section.php?id=253439) contiene una guía general que describe un informe grupal. La pauta específica adjunta para esta evaluación establece trabajo individual en AWS Academy, un sistema de gestión y un PDF generado desde los datos registrados. Este proyecto aplica esas especificaciones.

## Secuencia de trabajo para el laboratorio

La [plantilla de CloudFormation](infra/aws-academy.yml) describe la red, las reglas, dos instancias Ubuntu y el disco de respaldos. Si CloudFormation está habilitado en AWS Academy, cargarla con una zona, una AMI Ubuntu, el tipo permitido, una llave existente y la IP administrativa `/32`. La tabla privada queda con ruta local y la base usa `10.6.2.10`. El disco debe configurarse con LUKS en el sistema operativo, y la instalación, el endurecimiento y las pruebas se acreditan después de ejecutar los procedimientos. [Referencia de AWS CloudFormation para EC2](https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-resource-ec2-instance.html)

1. Confirma las fechas de trabajo y defensa. Pon fechas, responsables y dependencias en **Planificación**. Calcula un costo mensual comparable con las calculadoras de [AWS](https://calculator.aws/) y [Microsoft Azure](https://azure.microsoft.com/pricing/calculator/). Registra región, tipo de máquina, horas, discos, respaldo, IP, transferencia, moneda y fuente de cada precio.
2. Crea `VPC-06` (`10.6.0.0/16`), la subred pública `10.6.1.0/24` con ruta a `IGW-06` y la privada `10.6.2.0/24` con tabla propia. En el estado final la subred privada debe tener solo ruta local y carecer de asignación automática de IP pública. En los CIDR el octeto se escribe `6`.
3. Crea las instancias Ubuntu `web-06` y `bd-06`. Etiqueta los grupos `sg-web-06` y `sg-bd-06`. En el primero autoriza HTTP/HTTPS público y SSH desde la IP administrativa `/32`. En el segundo autoriza PostgreSQL `5432` desde el grupo web y SSH desde la IP privada de `web-06`. Reproduce las restricciones en el firewall de cada host y conserva capturas legibles.
4. Despliega el portal de préstamos en `web-06` y prueba que inserta equipos y préstamos y lista los registros relacionados desde `ti3062_06`. Mantén las credenciales en la configuración privada del servicio.
5. Aplica el endurecimiento en ambas instancias. Registra los tres roles, grupos y usuarios con sufijo `06`, los directorios restringidos, `sudoers`, llaves ED25519, límites SSH, TOTP de administración y auditoría. Registra también LUKS en `/respaldos`, copia diaria con cron, restauración comprobada y snapshots de ambas instancias. Retira cualquier salida a Internet temporal de la subred privada antes de verificarla.
6. Ejecuta las pruebas y documenta la salida observada. Por cada prueba registra ID, objetivo, procedimiento, resultado esperado, resultado obtenido, captura y control NIST. Para una falla, documenta su impacto y corrección en **Hallazgos**. Actualiza CIA, Gobierno TI y riesgos residuales a partir de lo observado.

| Pruebas obligatorias | Evidencia esperada |
| --- | --- |
| P1. Portal desde Internet | Inserta un préstamo y vuelve a mostrarlo desde la base de datos. |
| P2. Base fuera de alcance exterior | Configuración sin IP pública y prueba externa en el laboratorio autorizado. |
| P3. Conexión web a base | Cuenta de aplicación con acceso y privilegios mínimos desde `web-06`. |
| P4. Salida de la base | Tabla de rutas final y prueba de salida que falla desde `bd-06`. |
| P5 y P6. SSH | Rechazo por contraseña o root, rechazo de acceso administrativo sin TOTP. |
| P7. Sudo | Denegación y evento registrado en `auditd`. |
| P8. LUKS | El respaldo queda inaccesible mientras el volumen está cerrado. |

La matriz inicial incluye pruebas complementarias de restauración, rendimiento, trazabilidad y privilegios. Usa la publicación oficial de [NIST SP 800-53 Rev. 5](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final) para revisar la aplicabilidad final de cada control.

## Publicación y entrega

1. Usa el repositorio público `ti3062-06` de tu cuenta de GitHub. Antes de publicar, revisa el contenido del JSON y de las capturas para que las evidencias estén libres de llaves privadas, secretos MFA, códigos QR y códigos de emergencia. Mantén los cambios de implementación en commits sucesivos.
2. El proyecto `ti3062-06` usa [carga directa de Cloudflare Pages](https://developers.cloudflare.com/pages/get-started/direct-upload/). Para una actualización, ejecuta `node scripts/build.mjs` y carga el contenido de `dist` desde el proyecto de Pages. GitHub conserva la fuente y el historial de la rama `main`.
3. Abre el sitio publicado, importa el JSON más reciente si trabajaste en otro navegador y revisa la portada. Versiona el JSON de entrega como `data/proyecto-06.json`, genera el informe desde el sitio y comprueba la infraestructura durante la defensa.

El JSON publicado incluye la implementación inicial del 4 de diciembre de 2026 y la verificación del 10 de diciembre. Las etapas del cronograma preservan el orden del plan y las fechas registran la ejecución. P1–P8 y las pruebas complementarias aprobadas están documentadas en el sistema. Las estimaciones mensuales tienen respaldo en la cotización oficial de AWS, la tarifa de snapshots EBS y la exportación de Azure Pricing Calculator enlazadas en la rúbrica.

## Arranque para la defensa

1. Inicia el Learner Lab y comprueba en `us-east-1` que ambas instancias de `ti3062-06` estén ejecutándose. Confirma que `ip-web-06` continúa asociada a web-06 y que la IP administrativa coincide con la autorizada en el Security Group y UFW. Una IPv4 elástica puede generar cargos mientras está reservada, incluso con la instancia detenida.
2. Verifica el servicio por HTTPS. Si cambió la IPv4, ejecuta `sudo bash /usr/local/libexec/ti3062-06/servicio-tls.sh IP_PUBLICA_ACTUAL` en `web-06` para emitir el certificado y actualizar Nginx. El certificado IP de Let's Encrypt se renueva mediante `ti3062-certbot.timer` mientras esa dirección se conserve.
3. Ingresa a `bd-06` con una llave ED25519 y TOTP del usuario `admin06`, saltando desde `web-06`. Después de un arranque, entrega por la entrada estándar la llave LUKS al script `/usr/local/libexec/ti3062-06/respaldo-luks.sh vol-0170d8146ae81fbbf` ejecutado con sudo. Comprueba `findmnt /respaldos` y la ejecución de `/usr/local/sbin/respaldo-ti3062-06` como postgres.
4. Abre Cloudflare Pages, verifica las pruebas AWS e importa el JSON del repositorio si ves datos anteriores. Usa **Generar PDF** y demuestra una edición reversible. En el portal usa la clave privada de operador y un código de solicitante ficticio.

Las claves, el registro TOTP y la configuración administrativa de SSH se custodian localmente. El acceso de instalación `ubuntu` quedó deshabilitado. Los snapshots son privados en la cuenta de AWS Academy. El juego de snapshots del 10 de diciembre contiene los discos raíz y el EBS de respaldos. Este último conserva el cifrado LUKS.
