# Revisión de la rúbrica TI3062-06

Revisión de las páginas 7 y 8 de la pauta. El estado indica qué evidencia existe para cada indicador. Las pruebas del entorno local y las estimaciones comerciales se identifican por su alcance. La calificación corresponde al docente.

| Indicador | Máximo | Estado y evidencia para la defensa |
| --- | --- | --- |
| 4.1.1.G.1 · Contexto y actores | 4 | Documentado. El encargado del laboratorio, el solicitante, administración y auditoría participan en los procesos de alta, préstamo, consulta y recuperación. Explicar el impacto de una interrupción sobre la atención. |
| 4.1.1.G.2 · Características del problema | 4 | Documentado. Dos tablas relacionadas, alta y consulta, segmentación, acceso administrativo reforzado y respaldo cifrado se reflejan en el modelo y el diseño. |
| 4.1.1.G.3 · Requisitos funcionales y no funcionales | 4 | Documentado. RF-01 a RF-06 y RNF-01 a RNF-07, con criterios de aceptación y vínculos en la matriz NIST. |
| 4.1.1.G.4 · Dependencias y limitaciones | 4 | Diseño documentado. Justificar en el entorno final el efecto de la región, el tamaño disponible, DNS/TLS, el almacenamiento y las restricciones del laboratorio. |
| 4.1.2.G.5 · Alternativas cloud | 4 | Documentado. AWS EC2/VPC/EBS y Azure Virtual Machines/VNet/Managed Disks con dimensionamiento común. |
| 4.1.2.G.6 · Análisis de alternativas | 4 | Documentado como estimación comercial. Ambos escenarios usan Linux con 2 vCPU, 4 GiB y 730 horas. Conservar las estimaciones de calculadora con sus parámetros para la defensa. |
| 4.1.2.G.7 · Tabla comparativa | 4 | Documentada en el PDF dinámico y en Alternativas cloud. Relacionar diferencias de costo y operación con aislamiento, respaldo y restricciones del laboratorio. |
| 4.1.2.G.8 · Selección y Gobierno TI | 4 | Selección de AWS Academy respaldada por el contexto del curso, la arquitectura y los RF/RNF vinculados. Confirmar impacto sobre responsabilidades operativas y continuidad. |
| 4.1.3.G.9 · Componentes con control de acceso | 4 | Diseño y permisos SQL probados localmente. En AWS, mostrar usuarios, grupos, cuenta del servicio, ruta de acceso al portal y regla del puerto de PostgreSQL. |
| 4.1.3.G.10 · Controles NIST | 4 | Matriz inicial registrada. AC-6, IA-2(1), SC-7 y CP-9 se vinculan a riesgos y requisitos. Verificar su resultado en el laboratorio. |
| 4.1.3.G.11 · Justificación de controles | 4 | Documentada por riesgo, punto de aplicación, capa y requisito. Completar el impacto observado al verificar los controles desplegados. |
| 4.1.3.G.12 · Integración por capas | 5 | Diseño de identidad, red, aplicación y proveedor trazado en la matriz. Demostrar el encadenamiento desde la solicitud HTTP hasta el usuario SQL y los registros. |
| 4.1.4.G.13 · Servicio principal | 4 | Portal probado localmente con PostgreSQL. Pendiente verificar el servicio en `web-06`, el acceso externo y la persistencia en `bd-06`. |
| 4.1.4.G.14 · Seguridad mínima | 4 | Pendiente evidencia AWS de roles, firewall, Security Groups, puertos y refuerzos de SSH, TOTP y auditoría. |
| 4.1.4.G.15 · Disponibilidad | 5 | Pendiente evidencia de zona real, copias y snapshots, y restauración medida. Explicar el punto único residual de una sola zona. |
| 4.1.4.G.16 · Evidencias técnicas | 5 | E-LOCAL-01 y E-LOCAL-02 verifican el desarrollo en el equipo. Incorporar capturas AWS de reglas, comandos y operación con interpretación. |
| 4.1.5.G.17 · Pruebas de validación | 4 | P13 y P14 son locales. Registrar resultados y capturas reales de P1–P8 y de restauración, rendimiento y permisos. |
| 4.1.5.G.18 · Verificación de controles | 4 | Pendientes escenarios de acceso permitido y denegado, MFA, cifrado, roles, rutas y auditoría en el laboratorio. |
| 4.1.5.G.19 · Hallazgos técnicos | 4 | Registrar cada resultado relevante con clasificación, impacto y medida correctiva, vinculando los hallazgos con las pruebas. |
| 4.1.5.G.20 · Contraste requisitos/NIST | 4 | El asistente permite relacionar hallazgo, RF/RNF y código NIST. Completar el contraste con los resultados observados. |
| 4.1.6.G.21 · Análisis CIA | 4 | Análisis previsto registrado. Sustituir las conclusiones previstas por el impacto operativo demostrado en las pruebas. |
| 4.1.6.G.22 · Riesgos residuales | 4 | Identificados como propuestos. Confirmar impacto en continuidad y estado después de ejecutar restauración, acceso y aislamiento. |
| 4.1.6.G.23 · Coherencia Gobierno TI | 4 | Marco registrado para identidad, acceso, monitoreo, continuidad y respaldo. Vincular controles, responsables y resultados operativos. |
| 4.1.6.G.24 · Mejoras | 5 | Acciones de mejora planteadas. Incorporar evidencia de impacto, prioridad y vinculación a NIST y al responsable. |

## Supuestos reproducibles de costo mensual

Escenario de comparación en USD al 4 de diciembre de 2026. Dos máquinas Linux por 730 h, tres volúmenes de 32 GB/GiB para sistema y respaldo, 20 GB facturables de snapshots y una IPv4 pública. Se comparan costos base bajo demanda. El total efectivo depende de uso, descuentos, impuestos y cargos variables como transferencia, operaciones de disco y créditos de CPU.

| Componente | AWS us-east-1 | Azure East US |
| --- | ---: | ---: |
| Cómputo Linux, 2 vCPU, 4 GiB por instancia | 2 × 730 × USD 0,0418 | 2 × 730 × USD 0,0416 |
| Tres volúmenes | 3 × 32 × USD 0,08 | 3 × USD 2,40 |
| Snapshots, 20 GB facturables | 20 × USD 0,05 | 20 × USD 0,132 |
| IPv4 pública | 730 × USD 0,005 | 730 × USD 0,005 |
| Estimación mensual | **USD 73,36** | **USD 74,23** |

Los importes se reconstruyeron con los precios oficiales. El JSON enlaza las calculadoras correspondientes. Para la entrega formal, exportar o capturar en cada calculadora el desglose del escenario con los tamaños que efectivamente permita el laboratorio. [EC2 T3](https://aws.amazon.com/ec2/instance-types/t3/) · [EBS](https://aws.amazon.com/ebs/pricing/) · [VPC e IPv4](https://aws.amazon.com/vpc/pricing/) · [Catálogo minorista de Azure](https://learn.microsoft.com/en-us/rest/api/cost-management/retail-prices/azure-retail-prices) · [Calculadora AWS](https://calculator.aws/) · [Calculadora Azure](https://azure.microsoft.com/pricing/calculator/)
