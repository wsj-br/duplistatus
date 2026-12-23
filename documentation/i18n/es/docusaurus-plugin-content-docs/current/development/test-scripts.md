# Scripts de prueba {/* #test-scripts */}

El proyecto incluye varios scripts de prueba para ayudar con el desarrollo y las pruebas:

> [!NOTE]
> Se eliminaron los ayudantes de la raíz del repositorio heredado `pnpm` para la depuración de copias de seguridad atrasadas, las pruebas de matriz SMTP y las comprobaciones de puerto cron. Utilice la interfaz de usuario de la aplicación (**Configuración → Supervisión de copia de seguridad**), las API HTTP autenticadas y `curl` contra el servicio cron como se documenta a continuación.

## Generar datos de prueba {/* #generate-test-data */}

```bash
pnpm generate-test-data --servers=N
```

Este script genera datos de copia de seguridad de prueba para múltiples servidores y copias de seguridad.

El parámetro `--servers=N` es **obligatorio** y especifica el número de servidores a generar (1-30).

Utilice la opción `--upload` para enviar los datos generados al `/api/upload`

```bash
pnpm generate-test-data --servers=N --upload
pnpm generate-test-data --servers=N --upload --api-key=YOUR_UPLOAD_KEY
```

`--api-key` es necesario cuando Configuración → Claves API está configurado para requerir claves. El script vuelve a intentarlo una vez en caso de HTTP 429 para que una ejecución de `--upload` grande se mantenga dentro de los límites de tasa predeterminados.

**Ejemplos:**

```bash
# Generate data for 5 servers
pnpm generate-test-data --servers=5

# Generate data for 1 server with upload mode
pnpm generate-test-data --upload --servers=1

# Generate data for all 30 servers
pnpm generate-test-data --servers=30
```

El script también crea tres grupos de servidores y asigna cada servidor generado a uno de ellos:

- **Producción**: servidores de aplicaciones como `DB-PROD-01`, `WEB-PROD-01` y `API-PROD-01`
- **Infraestructura**: servidores como `BK-DR-01`, `MON-PROD-01`, `LB-PROD-01` y `DNS-PROD-01`
- **Oficina**: `MAIL-PROD-01`, `CRM-PROD-01`, `DOC-PROD-01`, `HR-PROD-01` y `COMP-PROD-01`
- **Sin agrupar**: `DEV-TEST-01` y `QA-TEST-01`

Un grupo se crea solo cuando al menos un servidor generado pertenece a él. El modo de base de datos directa elimina primero los grupos existentes. Una clave API con ámbito de grupo se deshabilita, coincidiendo con la eliminación del grupo en la aplicación.

El script asigna versiones de duplicati **por servidor** (la misma cadena de informe se escribe en cada copia de seguridad para ese servidor):

- **70–80% actual**: utiliza la última versión estable almacenada en caché de `configurations.duplicati_versions` cuando está disponible, de lo contrario, una alternativa fija (`2.1.0.5_stable`).
- **Restante más antiguo**: una versión estable estrictamente anterior para que la insignia del panel se compare como desactualizada (amarillo).
- El modo de base de datos directa borra `configurations` primero, luego restaura o inicializa la caché de versiones para que la comparación actual/desactualizada funcione de inmediato.
- Los recuentos pequeños no siempre pueden alcanzar el 70–80%: `--servers=1` es 100% actual; `--servers=2` o `3` mantiene al menos un servidor más antiguo; `--servers=6` es 5 actual (83%). `--servers=12` (utilizado por `pnpm take-screenshots`) es **9 actual / 3 más antiguo**.
- Cuando `pnpm take-screenshots` reduce posteriormente el conjunto de datos a tres servidores, mantiene el servidor de copia de seguridad atrasada protegido y **al menos un servidor de versión más antigua**.

>[!CAUTION]
> Este script elimina todos los datos anteriores en la base de datos y los reemplaza con datos de prueba.
> Realice una copia de seguridad de su base de datos antes de ejecutar este script.

## Comprobaciones de atraso y conectividad cron (desarrollo) {/* #overdue-checks-and-cron-connectivity-development */}

### Ejecutar una comprobación de copia de seguridad atrasada {/* #run-an-overdue-backup-check */}

Mientras la aplicación se está ejecutando:

- **IU (recomendado):** abra **Configuración → Supervisión de copia de seguridad** y utilice **Probar copias de seguridad atrasadas**. Eso ejecuta la misma lógica que el trabajo programado a través de `POST /api/notifications/check-overdue` autenticado.

### Estado del servicio Cron {/* #cron-service-health */}

```bash
curl http://localhost:8667/health
curl http://localhost:8666/api/cron/health
```

### Simulación de una Fecha o Hora específica {/* #simulating-a-specific-date-or-time */}

No existe una CLI integrada para inyectar una hora "Actual" simulada. Para conocer el algoritmo e ideas de pruebas manuales, consulte el archivo del repositorio `dev/OVERDUE_DETECTION_ALGORITHM.md` y la implementación en `src/lib/overdue-backup-checker.ts`.

## Validar exportación CSV {/* #validate-csv-export */}

```bash
pnpm validate-csv-export
```

Este script valida la funcionalidad de exportación CSV. Realiza lo siguiente:
- Prueba la generación de exportación CSV
- Verifica el formato y la estructura de los datos
- Comprueba la integridad de los datos en los Archivos exportados

Útil para garantizar que las exportaciones CSV funcionen correctamente antes de los lanzamientos.

## Bloquear temporalmente el Servidor NTFY (para pruebas) {/* #temporarily-block-ntfy-server-for-testing */}

```bash
sudo ./scripts/temporary_ntfy.sh_block.sh
```

Este script bloquea temporalmente el acceso a la red saliente hacia el Servidor NTFY (`ntfy.sh`) para probar el mecanismo de reintento de notificaciones. Realiza lo siguiente:
- Resuelve la Dirección IP del Servidor NTFY
- Añade una regla de iptables para bloquear el tráfico saliente
- Bloquea durante 10 segundos (configurable)
- Elimina automáticamente la regla de bloqueo al salir
- Requiere privilegios de root (sudo)

>[!CAUTION]
> Este script modifica las reglas de iptables y requiere privilegios de root. Úselo solo para probar los mecanismos de reintento de notificaciones.

## Pruebas de migración de base de datos {/* #database-migration-testing */}

El proyecto incluye scripts para probar las migraciones de base de datos desde versiones anteriores a la Versión Actual. Estos scripts garantizan que las migraciones de base de datos funcionen correctamente y preserven la integridad de los datos.

### Generar datos de prueba de migración {/* #generate-migration-test-data */}

```bash
./scripts/generate-migration-test-data.sh
```

Este script genera bases de datos de prueba para múltiples versiones históricas de la aplicación. Realiza lo siguiente:

1. **Detiene y elimina** cualquier contenedor de Docker existente
2. **Para cada Versión** (v0.4.0, v0.5.0, v0.6.1, 0.7.27, 0.8.21):
   - Elimina los Archivos de base de datos existentes
   - Crea un archivo de etiqueta de Versión
   - Inicia un contenedor de Docker con la Versión específica
   - Espera a que el contenedor esté listo
   - Genera datos de prueba usando `pnpm generate-test-data`
   - Toma una captura de pantalla de la interfaz de usuario con los datos de prueba
   - Detiene y elimina el contenedor
   - Vacía los Archivos WAL y guarda el esquema de la base de datos
   - Copia el archivo de base de datos a `scripts/migration_test_data/`

**Requisitos:**
- Docker debe estar instalado y configurado
- Chromium (a través de Playwright) debe estar instalado
- Acceso root/sudo para operaciones de Docker
- El volumen de Docker `duplistatus_data` debe existir

**Salida:**
- Archivos de base de datos: `scripts/migration_test_data/backups_<VERSION>.db`
- Archivos de esquema: `scripts/migration_test_data/backups_<VERSION>.schema`
- Capturas de pantalla: `scripts/migration_test_data/duplistatus_test_data_<VERSION>.png`

**Configuración:**
- Número de Servidores: Se establece mediante la variable `SERVERS` (Predeterminada: 3)
- Directorio de datos: `/var/lib/docker/volumes/duplistatus_data/_data`
- Puerto: 9666 (Puerto del contenedor de Docker)

>[!CAUTION]
> Este script requiere Docker y detendrá/eliminará los contenedores existentes. También requiere acceso sudo para las operaciones de Docker y el acceso al Sistema de archivos. Ejecute `pnpm take-screenshots:install` primero para instalar el navegador Chromium de Playwright si aún no lo ha hecho.

>[!IMPORTANT]
> Este script debía ejecutarse solo una vez, ya que en las nuevas versiones el desarrollador puede Copiar el archivo de base de datos y las capturas de pantalla directamente al directorio `scripts/migration_test_data/`. Durante el desarrollo, simplemente ejecute el script `./scripts/test-migrations.sh` para Probar las migraciones.

### Probar migraciones de base de datos {/* #test-database-migrations */}

```bash
./scripts/test-migrations.sh
```

Este script prueba las migraciones de base de datos desde versiones antiguas a la Versión Actual (4.0). Realiza lo siguiente:

1. **Para cada versión** (v0.4.0, v0.5.0, v0.6.1, 0.7.27, 0.8.21):
   - Crea una copia temporal de la base de datos de prueba
   - Ejecuta el proceso de migración usando `test-migration.ts`
   - Valida la estructura de la base de datos migrada
   - Comprueba la existencia de las tablas y columnas requeridas
   - Verifica que la versión de la base de datos sea la 4.0
   - Elimina los Archivos temporales

**Requisitos:**
- Las bases de datos de prueba deben existir en `scripts/migration_test_data/`
- Generadas ejecutando `generate-migration-test-data.sh` primero

**Salida:**
- Resultados de prueba codificados por colores (verde para éxito, rojo para Error)
- Resumen de las versiones aprobadas y con Error
- Mensajes de Error detallados para las migraciones fallidas
- Código de salida 0 si Todos los tests pasan, 1 si alguno falla

**Lo que valida:**
- La versión de la base de datos es 4.0 después de la migración
- Existen Todas las tablas requeridas: `servers`, `backups`, `configurations`, `users`, `sessions`, `audit_log`, `db_version`
- Existen las columnas requeridas en cada tabla
- La estructura de la base de datos es correcta

**Ejemplo de salida:**

```
==========================================
Database Migration Test Suite
==========================================

Testing migrations from old versions to version 4.0
Test data directory: /path/to/migration_test_data
Temporary directory: /path/to/migration_test_data/.tmp

----------------------------------------
Testing version: v0.4.0
----------------------------------------
  Copying database file to temporary location...
  Running migration test...
✅ Version v0.4.0: Migration test PASSED

==========================================
Test Summary
==========================================

✅ Passed versions (5):
  ✓ v0.4.0
  ✓ v0.5.0
  ✓ v0.6.1
  ✓ 0.7.27
  ✓ 0.8.21

All migration tests passed!
```

**Usos:**

```bash
# Run all migration tests
./scripts/test-migrations.sh

# Check exit code
echo $?  # 0 = all passed, 1 = some failed
```

>[!NOTE]
> Este script Usos el script de prueba de migración de TypeScript (`test-migration.ts`) internamente. El script de prueba valida la estructura de la base de datos después de la migración y garantiza la integridad de los datos.

## SMTP y Correo electrónico (desarrollo) {/* #smtp-and-email-development */}

Configurar SMTP en **Configuración → Correo electrónico** y utilice los flujos de prueba y notificación de Correo electrónico integrados en la aplicación. Los scripts auxiliares `pnpm set-smtp-test-config` y `pnpm test-smtp-connections` anteriores se eliminaron del repositorio.

## Probar script de punto de entrada de Docker {/* #test-docker-entrypoint-script */}

```bash
pnpm test-entrypoint
```

Este script proporciona un contenedor de prueba para `docker-entrypoint.sh` en el desarrollo local. Configura el entorno para Probar la funcionalidad de registro del punto de entrada y garantiza que los registros se escriban en `data/logs/` para que la aplicación pueda acceder a ellos.

**Lo que hace:**

1. **Siempre compila una Versión nueva**: Ejecuta automáticamente `pnpm build-local` para crear una compilación nueva antes de probar (no es necesario compilar manualmente primero)
2. **Compila el servicio cron**: Garantiza que el servicio cron esté compilado (`dist/cron-service.cjs`)
3. **Configura una estructura similar a Docker**: Crea los enlaces simbólicos y la estructura de directorios necesarios para imitar el entorno de Docker
4. **Ejecuta el script de punto de entrada**: Ejecuta `docker-entrypoint.sh` con las variables de entorno adecuadas
5. **Limpia**: Elimina automáticamente los Archivos temporales al salir

**Usos:**

```bash
# Run the test (builds fresh version automatically)
pnpm test-entrypoint
```

**Variables de entorno:**
- `PORT=8666` - Puerto para el servidor Next.js (coincide con `start-local`)
- `CRON_PORT=8667` - Puerto para el servicio cron
- `VERSION` - Se establece automáticamente en formato `test-YYYYMMDD-HHMMSS`

**Salida:**
- Los registros se escriben en `data/logs/application.log` (accesibles por la aplicación)
- La salida de la consola muestra la ejecución del script de punto de entrada
- Presione Ctrl+C para detener y Probar el vaciado de registros

**Requisitos:**
- El script debe ejecutarse desde el directorio raíz del repositorio (pnpm lo gestiona automáticamente)
- El script gestiona automáticamente todos los requisitos previos (compilación, servicio cron, etc.)

**Casos de uso:**
- Probar cambios en el script de punto de entrada localmente antes de la implementación en Docker
- Verificar la rotación de registros y la funcionalidad de registro
- Probar el apagado correcto y el manejo de señales
- Depuración del comportamiento del script de punto de entrada en un entorno local

## Validación de Resumen diario {/* #daily-summary-validation */}

```bash
pnpm validate-daily-summary
```

Ejecuta comprobaciones deterministas para la programación del Resumen diario (incluido el horario de verano), la agregación de instantáneas (solo las tareas de Copia de seguridad más recientes), la eliminación de la configuración de notificaciones obsoleta, las filas huérfanas de Copia de seguridad/servidor, la limpieza de Markdown, la alineación de columnas de tablas en texto sin formato, las reclamaciones del registro de entrega y la migración del esquema 4.1 → 4.2 con Plantillas personalizadas. No envía Correo electrónico ni NTFY.
