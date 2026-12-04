# Revisión de la rúbrica TI3062-06

Revisión de las páginas 7 y 8 de la pauta. El estado indica qué evidencia existe para cada indicador. Las pruebas del entorno local y las estimaciones comerciales se identifican por su alcance. La calificación corresponde al docente.

| Indicador | Máximo | Estado y evidencia para la defensa |
| --- | --- | --- |
| 4.1.1.G.1 · Contexto y actores | 4 | El sistema explica quién participa, sus procesos de alta, préstamo, consulta y recuperación y el impacto de una interrupción. Véase Problemática. |
| 4.1.1.G.2 · Características del problema | 4 | Las tablas relacionadas y el historial persistente demuestran las características del caso. La segmentación, MFA y el respaldo cifrado se acreditan con E-AWS-02, E-AWS-06 y E-AWS-08. |
| 4.1.1.G.3 · Requisitos funcionales y no funcionales | 4 | Seis RF y siete RNF con criterio de aceptación y vínculos con NIST. Véase Problemática y requerimientos. |
| 4.1.1.G.4 · Dependencias y limitaciones | 4 | Dependencias identificadas en el sistema. us-east-1a, Ubuntu, EC2, PostgreSQL, EBS y TLS para IPv4 condicionan disponibilidad, operación y recuperación. |
| 4.1.2.G.5 · Alternativas cloud | 4 | AWS EC2/VPC/EBS y Azure Virtual Machines/VNet/Managed Disks comparados con dimensionamiento común. |
| 4.1.2.G.6 · Análisis de alternativas | 4 | Estimaciones mensuales comparables y supuestos trazables en Alternativas cloud. Los totales se calcularon con tarifas oficiales y enlaces a las calculadoras. Las cotizaciones interactivas guardadas quedan pendientes. |
| 4.1.2.G.7 · Tabla comparativa | 4 | Tabla comparativa y justificación disponibles en la aplicación y en el PDF. Se relacionan costos, seguridad, disponibilidad y limitaciones del laboratorio. |
| 4.1.2.G.8 · Selección y Gobierno TI | 4 | Se eligió AWS Academy por el requisito académico y su capacidad de segmentación. Gobierno TI asigna custodia, privilegios, monitoreo, continuidad y copias por rol. |
| 4.1.3.G.9 · Componentes con control de acceso | 4 | Roles por servidor, sudo limitado, llave y TOTP, cuenta exclusiva PostgreSQL y origen permitido. E-AWS-04, E-AWS-06, E-AWS-07 y E-AWS-09. |
| 4.1.3.G.10 · Controles NIST | 4 | Matriz de 25 controles del alcance de la solución, con capa, riesgo, componente y requisito vinculado. CA-7 y RA-3 se registran como implementados con revisión manual. |
| 4.1.3.G.11 · Justificación de controles | 4 | La matriz justifica cada medida y los hallazgos relacionan riesgos, controles y pruebas. Ejemplos P3, P6, P7 y P8. |
| 4.1.3.G.12 · Integración por capas | 5 | Se demuestra integración entre identidad de Linux, frontera de red, usuario de aplicación y proveedor mediante P1–P7. La validación del certificado del enlace SQL permanece como mejora. |
| 4.1.4.G.13 · Servicio principal | 4 | Portal AWS con HTTP 308 a HTTPS, TLS 1.3, alta de equipo, préstamo y consulta persistente en PostgreSQL. P1 y E-AWS-01. |
| 4.1.4.G.14 · Seguridad mínima | 4 | Reglas de AWS y UFW, SSH restringido en ambos hosts, tres usuarios habilitados por instancia, TOTP, sudo limitado y auditd. E-AWS-02, E-AWS-05–07, E-AWS-09 y E-AWS-12. |
| 4.1.4.G.15 · Disponibilidad | 5 | Una zona justificada, cron diario, restauración probada y tres snapshots completos de web-06 y bd-06. P9, E-AWS-08 y E-AWS-11. |
| 4.1.4.G.16 · Evidencias técnicas | 5 | Captura del portal, extractos identificados de resultados reales de AWS y referencias a tarea y control. Los secretos se mantienen fuera de los datos y las imágenes. |
| 4.1.5.G.17 · Pruebas de validación | 4 | P1–P8 con comandos, resultado esperado, resultado observado y evidencias AWS. P9–P12 validan recuperación, rendimiento, trazabilidad y permisos. P13–P14 acreditan los flujos del sistema y del portal. |
| 4.1.5.G.18 · Verificación de controles | 4 | Pruebas positivas y negativas de red, permisos SQL, SSH y MFA, sudo, LUKS y restauración. La matriz registra controles verificados y controles operados con revisión manual. |
| 4.1.5.G.19 · Hallazgos técnicos | 4 | Hallazgos por comportamiento esperado, falla y riesgo, con efecto y acción. Se conservaron limitaciones confirmadas y la recuperación del 502 inicial. |
| 4.1.5.G.20 · Contraste requisitos/NIST | 4 | Cada hallazgo se vincula con identificadores de requisitos, controles NIST y pruebas. Ejemplos P1 y SC-8, P3 y AC-6, P8 y SC-28, P9 y CP-10. |
| 4.1.6.G.21 · Análisis CIA | 4 | Confidencialidad en rutas, acceso, TLS y LUKS. Integridad en relación SQL, privilegios y trazas. Disponibilidad mediante cron, snapshots y restauración medida. |
| 4.1.6.G.22 · Riesgos residuales | 4 | Seis riesgos abiertos con impacto, probabilidad y responsable. Sobresalen zona única, continuidad de AWS Academy, custodia, observación manual y protección del tránsito interno. |
| 4.1.6.G.23 · Coherencia Gobierno TI | 4 | Identidad, acceso, monitoreo, continuidad y respaldo con responsables, procedimientos y evidencias AWS. El cierre reconoce las revisiones que todavía son manuales. |
| 4.1.6.G.24 · Mejoras | 5 | Cada riesgo tiene una acción priorizada, responsable y controles relacionados. La fecha de defensa y el plazo de mejoras dependen de la programación académica. |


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
