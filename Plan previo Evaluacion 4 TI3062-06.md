# Plan previo de la Evaluación 4 TI3062-06

## Alcance del proyecto

**Tema:** Préstamos de equipos de laboratorio. **Estudiante:** Maximiliano Luis Aníbal Correa Castillo. **Número de lista:** 06.

El caso plantea que el laboratorio lleva el préstamo de equipos en registros separados. Al consultar un préstamo cuesta identificar qué equipo salió, cuándo debe regresar y qué antecedentes recuperar si se pierde el registro. El encargado necesita registrar y consultar préstamos. El solicitante se identifica mediante un código ficticio en las pruebas. Administración mantiene la infraestructura y auditoría verifica los controles y la recuperación. Los procesos cubiertos son el alta de equipos, el registro de préstamos, la consulta del historial y la recuperación del servicio.

| Aplicación | Alcance propuesto | Demostración mínima |
| --- | --- | --- |
| Portal de préstamos en AWS Academy | Alta de equipos, formulario de préstamo y listado obtenido de PostgreSQL. | Registrar un equipo, crear un préstamo ligado a él y comprobar que persiste al recargar la página. |
| Sistema web de gestión en Cloudflare Pages | Asistente por etapas con resumen, edición, evidencias, importación y exportación JSON, y generación de PDF. | Importar el proyecto, editar un dato, generar dos PDF y comprobar que el segundo refleja la edición. |

Se propone Ubuntu Server en ambas EC2, PostgreSQL en la instancia privada y Node.js con Express en el portal de préstamos. Para el asistente se propone HTML, CSS y JavaScript con almacenamiento en el navegador y generación de PDF desde sus registros. Las dos aplicaciones tendrán datos y finalidades propias. El portal de préstamos usará datos ficticios en la demostración.

## Qué preparar antes de programar

1. Anotar la fecha oficial de entrega y defensa. Convertir los días relativos del cronograma en fechas de inicio y término. Asignar cada tarea a Maximiliano en el rol indicado.
2. Confirmar el acceso al laboratorio AWS Academy, GitHub y Cloudflare. Anotar región, zonas disponibles, créditos, tipos EC2 permitidos, espacio para discos y qué opciones se permiten para instalar paquetes en la instancia privada. Confirmar el nombre DNS y el método para habilitar HTTPS.
3. Definir en papel tres pantallas del portal de préstamos: equipos, alta de préstamo e historial. Definir las etapas del asistente y la información que debe estar completa en cada una.
4. Preparar los datos ficticios de demostración, la matriz de requisitos, los criterios de aceptación y los IDs de prueba. Por ejemplo, usar `EQ-006` para un multímetro y `LAB-06-A` como código de solicitante.
5. Cotizar dos arquitecturas equivalentes en las calculadoras oficiales y registrar los supuestos en el comparativo. Seleccionar zona, tipo de máquina y tamaños de disco compatibles con el laboratorio antes de aprovisionar.

## Planificación por hitos y tareas

D1 es el primer día efectivo de trabajo. Este calendario propone 12 jornadas. Las fechas oficiales, la región y los costos quedan por confirmar. Todas las tareas parten en estado **Pendiente** en esta planificación.

| ID | Hito y tarea | Rol | Inicio | Término | Depende de | Resultado esperado |
| --- | --- | --- | --- | --- | --- | --- |
| T01 | H1 · Definir problemática, actores y alcance | Desarrollo | D1 | D1 | — | Alcance y necesidades aprobados para el proyecto. |
| T02 | H1 · Verificar acceso, límites y cotizar proveedores | Administración | D1 | D2 | — | Supuestos confirmados y comparación con dos estimaciones. |
| T03 | H1 · Diseñar datos, pantallas, requisitos y pruebas | Desarrollo | D2 | D2 | T01 | Modelo de dos tablas, bosquejo y matriz de aceptación. |
| T04 | H1 · Revisar riesgos y controles por capa | Auditoría | D2 | D2 | T01 | Matriz NIST inicial con aplicación y prueba asociadas. |
| T05 | H2 · Construir asistente, JSON y PDF | Desarrollo | D3 | D5 | T03, T04 | Edición, persistencia e informe regenerable. |
| T06 | H2 · Construir y probar localmente el portal de préstamos | Desarrollo | D3 | D5 | T03 | Alta de equipo, inserción y listado de préstamos. |
| T07 | H2 · Crear VPC, tablas de ruta, grupos e instancias | Administración | D3 | D4 | T02, T04 | Topología e identidades de recursos registradas. |
| T08 | H2 · Aplicar SSH, MFA, permisos, firewall y auditoría | Administración | D5 | D6 | T07 | Configuraciones efectivas y evidencias de ambos hosts. |
| T09 | H2 · Desplegar portal, PostgreSQL y TLS | Desarrollo | D7 | D7 | T06, T08 | Portal operativo, cuenta SQL limitada y evidencia de persistencia. |
| T10 | H2 · Preparar LUKS, cron y restauración | Administración | D8 | D8 | T09 | Copia diaria programada y restauración verificada. |
| T11 | H2 · Retirar salida temporal y tomar snapshots | Administración | D9 | D9 | T09, T10 | Subred privada aislada y snapshots documentados para ambos servidores. |
| T12 | H3 · Ejecutar P1–P8 y pruebas complementarias | Auditoría | D10 | D10 | T05, T11 | Resultados, capturas y hallazgos vinculados. |
| T13 | H3 · Cerrar evaluación CIA y riesgos residuales | Auditoría | D11 | D11 | T12 | Evaluación de controles, Gobierno TI y acciones de mejora. |
| T14 | H3 · Publicar, verificar y ensayar defensa | Desarrollo | D11 | D12 | T05, T13 | URL pública, JSON final, PDF generado y defensa ensayada. |

## Modelo de datos y pantallas

**Portal de préstamos.** La tabla `equipos` tendrá `id`, `codigo` único, `nombre` y `categoria`. La tabla `prestamos` tendrá `id`, `equipo_id` como clave foránea, `solicitante_codigo`, `prestado_en` y `devolucion_prevista`. El formulario seleccionará un equipo que exista en la base. Validará campos obligatorios y fechas. El historial mostrará código y nombre de equipo, solicitante, fecha de préstamo y fecha de devolución prevista. Registrar la devolución efectiva puede incorporarse si queda tiempo.

**Asistente.** Arranca en un panel calculado con avance, tareas por estado, controles implementados, pruebas aprobadas y fallidas, y riesgos residuales. Las etapas son **Planificación**, **Problemática y requisitos**, **Alternativas cloud**, **Controles NIST**, **Implementación**, **Validación**, **Evaluación final** y **Documento**. Cada registro tiene un identificador estable para vincular tareas, requisitos, controles, pruebas y evidencias. La bitácora guarda fecha, responsable, configuración, comando o archivo, justificación y evidencia. La evidencia guarda título, descripción y referencia a una tarea o control. El PDF contiene portada y las siete secciones de la pauta y se vuelve a construir cada vez desde los datos del proyecto.

## Requerimientos y criterios de aceptación

| ID | Requerimiento | Criterio de aceptación |
| --- | --- | --- |
| RF-01 | Registrar equipos en el portal. | Un equipo creado desde el formulario aparece como opción al registrar un préstamo. |
| RF-02 | Registrar préstamos en PostgreSQL. | Solo se aceptan equipos existentes y fechas coherentes. El préstamo se conserva después de recargar. |
| RF-03 | Consultar el historial de préstamos. | El listado muestra el préstamo con el equipo relacionado y los datos ingresados. |
| RF-04 | Gestionar planificación, diseño, evidencia y cierre. | Al guardar una tarea, control o prueba se actualizan sus indicadores. Los registros se conservan al reabrir el navegador. |
| RF-05 | Exportar e importar el proyecto completo. | El JSON conserva registros, relaciones y capturas. Al importarlo en otro perfil, el proyecto se recupera. |
| RF-06 | Generar el PDF técnico desde el sistema. | Un dato editado se refleja en un PDF nuevo. La portada contiene estudiante, número, fecha y ambas URL. |
| RNF-01 | Aislar la base de datos. | `bd-06` carece de IP pública y ruta a Internet. PostgreSQL recibe conexiones desde el grupo web. |
| RNF-02 | Restringir el acceso administrativo. | SSH requiere llave y TOTP en administración. Rechaza root y contraseña. Los roles limitados tienen permisos apropiados. |
| RNF-03 | Restringir y proteger el acceso de aplicación. | La cuenta SQL es exclusiva, limitada a `ti3062_06` y al origen de `web-06`. Las consultas son parametrizadas y las credenciales se mantienen fuera de Git. El portal usa HTTPS. |
| RNF-04 | Auditar accesos y cambios. | Hay registros auditd para sudo y archivos de seguridad, y registros de accesos SSH en ambos hosts. |
| RNF-05 | Respaldar y recuperar el servicio. | Copia diaria con cron en `/respaldos` cifrado, restauración en una base de prueba y snapshots de ambas instancias. |
| RNF-06 | Mantener un rendimiento medible. | Objetivo propuesto: tiempo mediano de hasta 2 segundos para listar 100 préstamos ficticios, medido con 10 solicitudes y condiciones anotadas. |
| RNF-07 | Disponer de una entrega reproducible. | El sitio, el repositorio público y el JSON abren desde una sesión limpia. La infraestructura queda disponible para la defensa. |

## Arquitectura y opciones cloud

```mermaid
flowchart LR
    Visitante[Visitante del portal]
    Administracion[Equipo de administración]
    subgraph VPC["VPC-06 · 10.6.0.0/16"]
        IGW[IGW-06]
        Web["web-06 · Subred pública 10.6.1.0/24"]
        DB["bd-06 · Subred privada 10.6.2.0/24"]
        Web -->|PostgreSQL TCP 5432| DB
        Web -->|Salto SSH TCP 22| DB
        IGW --> Web
    end
    Visitante -->|HTTP y HTTPS| IGW
    Administracion -->|SSH desde IP autorizada| IGW
```

| Elemento | Diseño previsto |
| --- | --- |
| `VPC-06` | `10.6.0.0/16`. |
| Subred pública | `10.6.1.0/24`. Tabla con ruta local y `0.0.0.0/0` hacia `IGW-06`. Aloja `web-06`. |
| Subred privada | `10.6.2.0/24`. Tabla propia con ruta local al cierre y asignación automática de IP pública deshabilitada. Aloja `bd-06`. |
| Entrada `sg-web-06` | TCP `80/443` desde `0.0.0.0/0`. TCP `22` desde la IP administrativa `/32`. |
| Entrada `sg-bd-06` | TCP `5432` desde el Security Group web. TCP `22` solo desde `web-06` como salto administrativo. |
| PostgreSQL | Base `ti3062_06`, usuario de servicio `svc_prestamos06` y acceso limitado a la IP privada del servidor web. Conceder solo conexión y los permisos de esquema, tablas y secuencias necesarios para insertar y consultar. |
| Disponibilidad | Proponer una zona compartida para el laboratorio y justificarla tras confirmar la disponibilidad. Planificar snapshots y restauración. Una falla de zona forma parte de los riesgos residuales. |

Usar `sg-web-06` y `sg-bd-06` como etiquetas `Name`. Para el campo **Security group name**, usar `web-06-ingress` y `bd-06-ingress`, porque AWS reserva el prefijo `sg-` en ese campo. Mantener un firewall de host en cada instancia. En el host de base de datos, reflejar el origen permitido con la IP privada de `web-06`. [Reglas y nombres de Security Groups en AWS](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html)

| Alternativa | Servicios equivalentes | Seguridad y disponibilidad | Beneficio y limitación | Costo mensual |
| --- | --- | --- | --- | --- |
| AWS | EC2, VPC, Security Groups, EBS y snapshots | Subred privada, referencia al SG web y recuperación desde copias. | Entorno exigido para la ejecución. La cuenta académica condiciona servicios y permisos. | Pendiente de la [cotización en AWS](https://calculator.aws/). |
| Microsoft Azure | Virtual Machines, Virtual Network, Network Security Groups, Managed Disks y snapshots | Segmentación por red y filtrado con NSG, con snapshots para recuperación. | Permite evaluar un diseño equivalente. La disponibilidad de tamaños y zonas depende de la región. | Pendiente de la [cotización en Azure](https://azure.microsoft.com/pricing/calculator/). |

Cotizar dos VM Ubuntu, una IP pública, almacenamiento por instancia, volumen de respaldo, snapshots y tráfico saliente. Usar igual moneda y 730 horas mensuales para comparar, con tamaños equivalentes y fecha de consulta. Registrar las regiones, SKU, montos, supuestos y enlace o captura. AWS Academy se selecciona para la ejecución requerida y permite cumplir el aislamiento de `RNF-01`, las medidas compensatorias de `RNF-02` y la recuperación de `RNF-05`.

## Matriz inicial de seguridad y riesgos

| Controles NIST | Riesgo y punto de aplicación | Capa | Requisito y comprobación |
| --- | --- | --- | --- |
| AC-2, AC-3, AC-6 | Cuentas o permisos indebidos. Usuarios y grupos Linux, directorios, sudoers y cuenta SQL. | Identidad y aplicación | RNF-02 y RNF-03. P3 y P7, más revisión de permisos efectivos. |
| IA-2(1), IA-5, AC-17 | Uso de una credencial robada o acceso remoto indebido. SSH, llaves ED25519 y TOTP administrativo. | Identidad y red | RNF-02. P5 y P6, más acceso válido con ambos factores. |
| SC-7, CM-7 | Exposición de PostgreSQL o tráfico no previsto. Rutas, Security Groups y firewalls. | Red y proveedor | RNF-01. P2, P3 y P4. |
| SC-8, SI-10 | Exposición en tránsito o entradas inconsistentes. TLS, validación de los formularios y consultas parametrizadas. | Aplicación | RNF-03 y RF-02. P1 y pruebas de entradas inválidas. |
| AU-2, AU-3, AU-6, AU-12 | Ausencia de trazabilidad. `auditd`, logs SSH y revisión de eventos. | Identidad y aplicación | RNF-04. P7 y revisión de eventos de configuración y autenticación. |
| CM-2, CM-6 | Desviación entre el diseño y lo aplicado. Parámetros de Ubuntu, reglas y configuración de servicios. | Proveedor e identidad | RNF-01 y RNF-02. Contrastar bitácora, configuración efectiva y pruebas. |
| SC-28, CP-9, CP-10 | Exposición o pérdida de respaldos. LUKS, cron, snapshots y restauración. | Aplicación y proveedor | RNF-05. P8 y restauración comprobada. |
| SA-11 | Defectos de implementación o comportamiento lento. Formulario, historial y asistente. | Aplicación | RF-01 a RF-06 y RNF-06. Ejecución de pruebas funcionales, regresión del informe y medición de rendimiento. |
| RA-3, CA-2, CA-7 | Riesgos sin evaluar o controles degradados. Validación, análisis CIA y seguimiento. | Proveedor | RNF-07. Revisar resultados, hallazgos y responsables de mejora. |

Al pasar esta matriz al sistema, desglosar cada código en un registro y asignarle la capa concreta en la que se aplica. Revisar la aplicabilidad según la configuración final. [Catálogo NIST SP 800-53 Rev. 5](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final)

| Riesgo inicial | Impacto previsto | Mejora que se evaluará al cierre |
| --- | --- | --- |
| Exposición de la base por una regla o ruta incorrecta | Pérdida de confidencialidad e integridad. | Comprobar SG, rutas y pruebas negativas en cada cambio. SC-7. |
| Interrupción de un host o de la zona | Portal indisponible y atención detenida. | Medir el tiempo real de recuperación y evaluar redundancia futura. CP-10. |
| Copia incompleta o irrecuperable | Pérdida de parte del historial. | Verificar ejecución diaria y restaurar con un conjunto de prueba. CP-9 y CP-10. |
| Pérdida de acceso administrativo | Demora para aplicar cambios o restablecer el servicio. | Comprobar el procedimiento de recuperación de acceso del laboratorio. IA-5. |

El cierre debe indicar qué evidencia respalda la **confidencialidad** de la red y las copias, la **integridad** de los registros y la **disponibilidad** tras una restauración. Para Gobierno TI, asignar responsables y frecuencia de revisión de identidades, permisos, auditoría, continuidad y respaldo. Por cada riesgo residual registrar su impacto operativo, control, acción y responsable.

## Lista de implementación y evidencias previstas

- En `web-06` y `bd-06`, preparar tres grupos funcionales y hasta tres usuarios por instancia, uno por grupo. Nombres propuestos `administracion06`, `desarrollo06`, `auditoria06` y usuarios `admin06`, `dev06`, `audit06`. Usar directorios restringidos y comandos específicos en `/etc/sudoers.d/` para roles no administradores.
- Configurar por usuario las llaves ED25519. En ambos hosts verificar `PermitRootLogin no`, `PasswordAuthentication no`, `MaxAuthTries 3`, `ClientAliveInterval`, `ClientAliveCountMax`, `MaxSessions` y `AllowGroups`. Probar el TOTP obligatorio del grupo administrador antes de cerrar la sesión de configuración.
- Configurar `auditd` para el uso de sudo y los cambios en `/etc/passwd`, `/etc/sudoers`, `/etc/sudoers.d/` y `sshd_config`. Verificar los registros de accesos SSH.
- Planificar el montaje LUKS en `/respaldos` y guardar ahí las copias diarias de PostgreSQL en `bd-06`. Registrar los resultados del cron, una restauración de prueba con recuento de registros y las referencias de los snapshots de volúmenes de ambas instancias. Si se utiliza salida temporal, retirarla y verificar la tabla privada final antes de P4.
- Capturar los hostnames `web-06` y `bd-06` en las evidencias de terminal. Dar a cada captura un ID, título, descripción y vínculo con la tarea o el control. Mantener fuera de capturas y repositorio las credenciales, llaves privadas, secretos MFA, códigos QR y códigos de emergencia.

## Matriz de pruebas para la defensa

| ID | Qué se verifica | Resultado esperado y evidencia | NIST |
| --- | --- | --- | --- |
| P1 | Portal desde Internet en HTTP/HTTPS | El portal abre, inserta un préstamo y el historial lo lista. Captura del flujo y registro persistente. | SC-7, SC-8, SI-10 |
| P2 | Aislamiento externo de `bd-06` | La consola muestra que no hay IP pública. Registrar la verificación de puertos con `nmap` desde el origen externo autorizado del laboratorio y documentar la ausencia de una dirección pública para `bd-06`. | SC-7, CM-7 |
| P3 | Conexión web a la base de datos | La cuenta de aplicación logra consultar e insertar desde `web-06`, con privilegios limitados. | AC-3, AC-6, SC-7 |
| P4 | Salida a Internet de `bd-06` | Se registra el fallo de salida y la tabla privada con solo ruta local. | SC-7 |
| P5 | Restricciones de SSH | Los intentos con contraseña o como root son rechazados. | AC-17, CM-6 |
| P6 | MFA administrativo | La llave sola no permite entrar. Llave y TOTP habilitan la sesión autorizada. | IA-2(1), IA-5 |
| P7 | Mínimo privilegio de sudo | La operación fuera del rol se deniega y el evento queda registrado. | AC-6, AU-12 |
| P8 | LUKS cerrado | Los archivos del respaldo quedan inaccesibles cuando se cierra el volumen. | SC-28 |

Completar cada registro con fecha, objetivo, comando o procedimiento realmente ejecutado, resultado esperado, observado, captura y control. Agregar pruebas de restauración, rendimiento, entradas inválidas, auditoría, importación del JSON y regeneración del PDF. Clasificar los hallazgos como falla, desviación, comportamiento esperado o riesgo y vincularlos a un RF/RNF y a NIST.

## Entrega prevista

- Repositorio público `ti3062-06` con README que incluya descripción, autor, URL publicada e instrucciones. Conservar un historial de commits durante el desarrollo y publicar el archivo `/data/proyecto-06.json`.
- Sistema de gestión publicado como `ti3062-06.pages.dev`, accesible en la defensa.
- PDF técnico generado por el propio sistema con portada, planificación, problemática, cloud, NIST, implementación, validación y evaluación final.
- Portal de préstamos e infraestructura AWS Academy disponibles, y registros de pruebas listos para mostrar en vivo.
