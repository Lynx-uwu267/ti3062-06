# Revisión de la rúbrica TI3062-06

Revisión de las páginas 7 y 8 de la pauta. El estado indica qué evidencia existe para cada indicador. Las pruebas del entorno local y las estimaciones comerciales se identifican por su alcance. La calificación corresponde al docente.

| Indicador | Máximo | Estado y evidencia para la defensa |
| --- | --- | --- |
| 4.1.1.G.1 · Contexto y actores | 4 | Se documentan encargado, solicitante, administración y auditoría. La ausencia del portal retrasa entregas y devoluciones. La pérdida del historial y las trazas afecta la custodia y la investigación. |
| 4.1.1.G.2 · Características del problema | 4 | Cinco características ligadas al diseño: identificación única, relación equipo–préstamo, historial SQL, aislamiento con MFA y copia cifrada recuperable. |
| 4.1.1.G.3 · Requisitos funcionales y no funcionales | 4 | Seis RF y siete RNF con criterios de aceptación. Los trece están vinculados a NIST. El asistente detecta requisitos que pierdan su último vínculo. |
| 4.1.1.G.4 · Dependencias y limitaciones | 4 | Disponibilidad y dependencias justificadas: una AZ, EBS local, Learner Lab, IPv4 elástica y certificados público e interno. Se registraron la falla de IPv4 anterior y su corrección. |
| 4.1.2.G.5 · Alternativas cloud | 4 | AWS EC2/VPC/EBS y Azure Virtual Machines/VNet/Managed Disks comparados con dimensionamiento común. |
| 4.1.2.G.6 · Análisis de alternativas | 4 | Cotización de AWS guardada con ajuste de USD 1,00 por snapshots según tarifa EBS y exportación original de Azure. Ambos escenarios y fuentes constan en Alternativas cloud. |
| 4.1.2.G.7 · Tabla comparativa | 4 | Tabla comparativa y justificación disponibles en la aplicación y en el PDF. Se relacionan costos, seguridad, disponibilidad y limitaciones del laboratorio. |
| 4.1.2.G.8 · Selección y Gobierno TI | 4 | Se eligió AWS Academy por el requisito académico y la capacidad de aplicar el modelo. Gobierno TI asigna autorización de cambios, operación, verificación y recuperación. |
| 4.1.3.G.9 · Componentes con control de acceso | 4 | La consulta muestra datos ficticios y las altas requieren la clave privada de operador. La cuenta SQL limita lectura e inserción a ti3062_06. P1 devuelve 401 sin clave y 201 con operador. P15 verifica acceso con TLS y CA. |
| 4.1.3.G.10 · Controles NIST | 4 | Matriz de 25 controles del alcance de la solución, con capa, riesgo, componente y requisito vinculado. CA-7 y RA-3 se registran como implementados con revisión manual. |
| 4.1.3.G.11 · Justificación de controles | 4 | La matriz justifica cada medida y los hallazgos relacionan riesgos, controles y pruebas. Ejemplos P3, P6, P7 y P8. |
| 4.1.3.G.12 · Integración por capas | 5 | Cuatro capas encadenadas en producción: ED25519+TOTP, SG y UFW, operador/API/PostgreSQL con CA, y recursos AWS administrados por CloudFormation. P1, P6, P15 y P16. |
| 4.1.4.G.13 · Servicio principal | 4 | Portal público en IPv4 elástica verificado el 10 de diciembre. HTTP 308, HTTPS 200, alta y listado persistente. P10 registra una mediana anterior de 547 ms para 100 registros. |
| 4.1.4.G.14 · Seguridad mínima | 4 | SG y UFW restringidos, tres cuentas habilitadas, MFA, auditoría, IMDSv2 y TLS interno. Se retiró el perfil temporal tras verificar el nuevo acceso administrativo. |
| 4.1.4.G.15 · Disponibilidad | 5 | IPv4 elástica reduce la dependencia de cambios de dirección. Se acreditó ejecución real de cron, restauración y tres snapshots del 10 de diciembre. Una sola AZ y la sesión de AWS Academy siguen siendo riesgos documentados. |
| 4.1.4.G.16 · Evidencias técnicas | 5 | Capturas directas de instancias, grupo de seguridad, IPv4 elástica, snapshots y portal. Salidas de terminal identificadas por host muestran autenticación, TLS y respaldo. |
| 4.1.5.G.17 · Pruebas de validación | 4 | Ocho pruebas obligatorias aprobadas con evidencia. Se repitió P1 en la IPv4 estable. P15–P17 comprueban TLS interno, recuperación del acceso y ejecución cron. |
| 4.1.5.G.18 · Verificación de controles | 4 | Acceso permitido y denegado para SQL, operador, sudo y MFA. Se probó LUKS cerrado, hash al reabrir y recuperación del préstamo. |
| 4.1.5.G.19 · Hallazgos técnicos | 4 | Hallazgos con efecto operativo y acción. Se documentaron el HTTP 502 inicial y la pérdida de HTTPS por cambio de IP. La corrección cuenta con evidencia del nuevo acceso. |
| 4.1.5.G.20 · Contraste requisitos/NIST | 4 | Cada hallazgo vincula RF/RNF, controles NIST y pruebas. El rechazo sin TLS en P15 explica el efecto operativo de SC-8 y el retorno de HTTPS en P16 el de CP-10. |
| 4.1.6.G.21 · Análisis CIA | 4 | Confidencialidad mediante fronteras, MFA y TLS. Integridad mediante rol de operador, relaciones SQL y trazas. Disponibilidad medida con repetición de P1, backup real y restauración. |
| 4.1.6.G.22 · Riesgos residuales | 4 | Riesgos residuales con impacto y responsable. Zona única, parada de Learner Lab, vigilancia manual y vencimiento de certificados están asociados a procedimientos. |
| 4.1.6.G.23 · Coherencia Gobierno TI | 4 | Identidad, acceso, monitoreo, continuidad y respaldo asociados a responsables y pruebas. Se retiró el perfil IAM temporal del servidor tras usarlo para recuperación. |
| 4.1.6.G.24 · Mejoras | 5 | Comparación verificable antes y después: HTTPS anterior inaccesible frente a HTTP 200 en IPv4 elástica; escrituras sin credencial rechazadas; conexión SQL sin TLS rechazada; cron y restauración comprobados. |


## Supuestos reproducibles de costo mensual

Escenario de comparación en USD al 4 de diciembre de 2026. Dos máquinas Linux por 730 h, tres volúmenes de 32 GB/GiB para sistema y respaldo, 20 GB facturables de snapshots y una IPv4 pública. Se comparan costos base bajo demanda. El total efectivo depende de uso, descuentos, impuestos y cargos variables como transferencia, operaciones de disco y créditos de CPU.

| Componente | AWS us-east-1 | Azure East US |
| --- | ---: | ---: |
| Cómputo Linux, 2 vCPU, 4 GiB por instancia | 2 × 730 × USD 0,0416 | 2 × 730 × USD 0,0416 |
| Tres volúmenes | 3 × 32 × USD 0,08 | 3 × USD 2,40 |
| Snapshots, 20 GB facturables | 20 × USD 0,05 | 20 × USD 0,132 |
| IPv4 pública | 730 × USD 0,005 | 730 × USD 0,005 |
| Estimación mensual | **USD 73,07** | **USD 74,23** |

La cotización de AWS cubre cómputo, discos e IPv4 por USD 72,07. El total comparable agrega USD 1,00 por 20 GB de snapshots estándar a tarifa EBS. El archivo original de Azure incluye todo el escenario por USD 74,226, mostrado como USD 74,23. [Estimación oficial de AWS](https://calculator.aws/#/estimate?id=0817e53360120d8be7111f652046c6a8aaf3aa813) · [Tarifa de snapshots EBS](https://aws.amazon.com/ebs/pricing/#Pricing) · [Exportación de Azure Pricing Calculator](costos/estimacion-azure-ti3062-06.xlsx)
