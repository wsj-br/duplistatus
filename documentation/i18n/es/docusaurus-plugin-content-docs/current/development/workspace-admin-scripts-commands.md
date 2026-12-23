# Scripts y comandos de Administración del área de trabajo {/* #workspace-admin-scripts--commands */}

## Limpiar base de datos {/* #clean-database */}

```bash
./scripts/clean-db.sh
```

Limpia la base de datos eliminando todos los datos, pero conservando el esquema y la estructura de la base de datos.

>[!CAUTION]
> Utilícelo con precaución, ya que esto eliminará todos los datos existentes.

## Limpiar artefactos de compilación y dependencias {/* #clean-build-artefacts-and-dependencies */}

```bash
scripts/clean-workspace.sh
```

Elimina todos los artefactos de compilación, el directorio node_modules y otros archivos generados para garantizar un estado limpio. Esto es útil cuando necesita realizar una instalación nueva o resolver problemas de dependencias. El comando eliminará:
- Directorio `node_modules/`
- Directorio de compilación `.next/`
- Directorio `dist/`
- Directorio `out/`
- Directorio `.turbo/`
- `pnpm-lock.yaml`
- `data/*.json` (archivos de Copia de seguridad JSON de desarrollo)
- `public/documentation`
- `documentation/.docusaurus`, `.cache`, `.cache-*`, `build`, `node_modules`, `pnpm-lock.yaml`
- Directorio `.genkit/`
- Archivos `*.tsbuildinfo`
- Caché del almacén de pnpm (mediante `pnpm store prune`)
- Caché de compilación de Docker y limpieza del Sistema (imágenes, redes, volúmenes)

## Limpiar Docker Compose y el entorno de Docker {/* #clean-docker-compose-and-docker-environment */}

```bash
scripts/clean-docker.sh
```

Realice una limpieza completa de Docker, lo cual es útil para:
- Liberar espacio en disco
- Eliminar artefactos de Docker antiguos o no utilizados
- Limpiar después de sesiones de desarrollo o pruebas
- Mantener un entorno de Docker limpio

## Actualizar los paquetes a la Última versión {/* #update-the-packages-to-the-latest-version */}

Puede actualizar los paquetes manualmente usando:

```bash
ncu --upgrade
pnpm update
```

O utilice el script automatizado (prefiera `source` para que **nvm** se aplique a su shell Actual; para **CI** o ejecuciones no interactivas, utilice `CI=1` o `UPGRADE_ALLOW_EXEC=1`):

```bash
source ./scripts/upgrade-dependencies.sh
```

El script `upgrade-dependencies.sh` automatiza todo el proceso de actualización de dependencias. Es agnóstico al proyecto: el gestor de paquetes, los paquetes del área de trabajo y el comando de verificación de cada paquete se detectan automáticamente (por lo que los paquetes raíz y `documentation/` se actualizan, sin rutas codificadas). Este:
- Obtiene la configuración de herramientas mediante `upgrade-tools.sh` (nvm / Node LTS, `pnpm` global, `npm-check-updates`, `doctoc`)
- Realiza actualizaciones **build-safe** para cada paquete: `npm-check-updates` resuelve las versiones más recientes, luego la instalación y `typecheck`/`lint` se ejecutan desde la raíz del área de trabajo. Las actualizaciones que fallan en la verificación se dividen editando `package.json` (no `pnpm add`, que pnpm rechaza en la raíz del área de trabajo). Las puertas de pares integradas fijan `eslint` y `typescript` Cuándo `eslint-plugin-react` / `typescript-eslint` aún no permiten la versión principal más reciente.
- Actualiza el archivo de bloqueo de pnpm del área de trabajo e instala las dependencias
- Actualiza la base de datos de browserslist
- Comprueba si existen vulnerabilidades (`pnpm audit`) y aplica correcciones que no rompen la compilación (`pnpm audit --fix`)
- Ejecuta `pnpm check:domutils-compat` cuando dicho script está presente e indica si se puede eliminar el contenedor temporal `packages/domutils-compat`
- **Prioritises security**: si una dependencia directa vulnerable solo puede corregirse mediante una actualización que rompe la compilación, se fuerza la aplicación de la versión segura y se notifican los Errores de compilación para que el código pueda actualizarse por motivos de compatibilidad
- Imprime un resumen (paquetes actualizados frente a paquetes con cambios que rompen la compilación Omitido, vulnerabilidades corregidas/restantes y una ruta de instantánea del manifiesto para la reversión manual)
- Copia `package.json` y los archivos de bloqueo con `/usr/bin/cp` para que un Alias interactivo de `cp` (por ejemplo, `cp -i`) no solicite sobrescribir esos Archivos

Este script proporciona un flujo de trabajo completo para mantener las dependencias actualizadas y seguras.

## Comprobar paquetes no utilizados {/* #check-for-unused-packages */}

```bash
pnpm depcheck
```

## Actualizar información de Versión {/* #update-version-information */}

```bash
./scripts/update-version.sh
```

Este script actualiza automáticamente la información de la Versión en varios Archivos para mantenerlos sincronizados. Realiza lo siguiente:
- Extrae la versión de `package.json`
- Actualiza el archivo `.env` con la variable `VERSION` (la crea si no existe)
- Actualiza el `Dockerfile` con la variable `VERSION` (si existe)
- Actualiza el campo de versión `documentation/package.json` (si existe)
- Solo actualiza si la versión ha cambiado
- Proporciona información sobre cada operación

## Publicar una versión de GitHub {/* #publish-a-github-release */}

```bash
pnpm release:github:dry
pnpm release:github
```

`pnpm release:github:dry` reescribe `README.md` y `RELEASE_NOTES_github_<version>.md` ignorados por git, y se detiene si los archivos rastreados cambian para que pueda confirmarlos primero. `pnpm release:github` actualiza solo ese archivo de notas, etiqueta `v<package.json version>` en HEAD, publica la versión de GitHub y despliega el sitio de Docusaurus. Consulte [Gestión de versiones](./release-management.md).

## Script de comprobaciones previas {/* #pre-checks-script */}

```bash
./scripts/pre-checks.sh
```

Este script ejecuta comprobaciones previas antes de iniciar el Servidor de desarrollo, compilar o iniciar el Servidor de producción. Realiza lo siguiente:
- Asegura que el archivo `.duplistatus.key` exista (mediante `ensure-key-file.sh`)
- Actualiza la información de la Versión (mediante `update-version.sh`)

Este script es llamado automáticamente por `pnpm dev`, `pnpm build` y `pnpm start-local`.

## Asegurar que el archivo de clave exista {/* #ensure-key-file-exists */}

```bash
./scripts/ensure-key-file.sh
```

Este script asegura que el archivo `.duplistatus.key` exista en el directorio `data`. Realiza lo siguiente:
- Crea el directorio `data` si no existe
- Genera un nuevo archivo de clave aleatoria de 32 bytes si falta
- Establece los permisos de archivo en 0400 (solo Lectura para el propietario)
- Corrige los permisos si son incorrectos

El archivo de clave se utiliza para operaciones criptográficas en la aplicación.

## Recuperación de cuenta de Administración {/* #admin-account-recovery */}

```bash
./admin-recovery <username> <new-password>
```

Este script permite la recuperación de cuentas de Administración si están Bloqueado o se ha olvidado la Contraseña. Realiza lo siguiente:
- Restablece la Contraseña para el Usuario especificado
- Desbloquea la cuenta si estaba Bloqueado
- Restablece el contador de intentos de inicio de sesión con Error
- Borra el indicador "Debe cambiar la contraseña"
- Valida que la Contraseña cumpla con los requisitos de seguridad
- Registra la Acción en el Registro de auditoría

**Ejemplo:**

```bash
./admin-recovery admin NewPassword123
```

>[!CAUTION]
> Este script modifica directamente la base de datos. Úselo solo cuando sea necesario para la recuperación de la cuenta.

## Copiar imágenes {/* #copy-images */}

```bash
./scripts/copy-images.sh
```

Copia los archivos de imagen de `documentation/static/img` a sus ubicaciones correspondientes en la aplicación:
- Copia `favicon.ico` a `src/app/`
- Copia `duplistatus_logo.png` a `public/images/`
- Copia `duplistatus_banner.png` a `public/images/`

Útil para mantener las imágenes de la aplicación sincronizadas con las imágenes de la documentación.

## Cambiar entre ai-i18n-tools local o npm {/* #switch-local-or-npm-ai-i18n-tools */}

```bash
./scripts/link-ai-i18n-tools.sh --local
./scripts/link-ai-i18n-tools.sh --remote
pnpm i18n:tools --local
pnpm i18n:tools --remote
```

Apunta este repositorio a una copia local de [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools) o de vuelta al paquete npm Publicado, y luego imprime la Versión resuelta. `--local` escribe `link:../ai-i18n-tools` (sobrescriba la ruta con `--path` o `AI_I18N_TOOLS_PATH`) para que `pnpm i18n:*` y `ai-i18n-tools/runtime` utilicen ambos ese árbol. El servidor de desarrollo de Next.js sigue esa copia local mientras el enlace esté presente; reinicie `pnpm dev` después de cambiar. `--remote` instala la última versión de npm como `^x.y.z`. No confirme el especificador `link:`.

## Comparar versiones entre el entorno de desarrollo y Docker {/* #compare-versions-between-development-and-docker */}

```bash
./scripts/compare-versions.sh
```

Este script compara las versiones entre su entorno de desarrollo y un contenedor Docker en ejecución. Realiza lo siguiente:
- Compara las versiones de SQLite solo por la versión principal (por ejemplo, 3.45.1 y 3.51.1 se consideran compatibles y se muestran como "✅ (major)")
- Compara las versiones de Node, npm y duplistatus exactamente (deben coincidir por completo)
- Muestra una tabla con formato que incluye Todos las comparaciones de versiones
- Proporciona un resumen con resultados codificados por colores (✅ para coincidencias, ❌ para discrepancias)
- Finaliza con el código 0 si Todas las versiones coinciden, o 1 si hay discrepancias

**Requisitos:**
- El contenedor Docker llamado `duplistatus` debe estar en ejecución
- El script lee la información de la versión de los registros del contenedor Docker

**Ejemplo de salida:**

```
┌─────────────────────────┬──────────────────────────────┬──────────────────────────────┬──────────────┐
│ Component               │ Development                  │ Docker                       │   Match      │
├─────────────────────────┼──────────────────────────────┼──────────────────────────────┼──────────────┤
│ SQLite                  │ 3.45.1                       │ 3.51.1                       │ ✅ (major)   │
│ Node                    │ 24.12.0                      │ 24.12.0                      │ ✅           │
│ npm                     │ 10.9.2                       │ 10.9.2                       │ ✅           │
│ Duplistatus             │ 1.2.1                        │ 1.2.1                        │ ✅           │
└─────────────────────────┴──────────────────────────────┴──────────────────────────────┴──────────────┘
```

**Nota:** Las versiones de SQLite se comparan solo por la versión principal porque las diferentes versiones de parche dentro de la misma versión principal suelen ser compatibles. El script indicará si las versiones de SQLite coinciden a nivel principal pero difieren en las versiones de parche.

## Visualización de la Configuración en la base de datos {/* #viewing-the-configurations-in-the-database */}

```bash
sqlite3 data/backups.db "SELECT key, value FROM configurations;" | awk -F'|' '
  {print "\n" $1 ": "; 
   if(index($2,"{")>0) {print $2 |"jq -C ."; close("jq -C .")} 
   else {print $2;}}' | less -R
```

```bash
sqlite3 /var/lib/docker/volumes/duplistatus_data/_data/backups.db "SELECT key, value FROM configurations;" | awk -F'|' '
  {print "\n" $1 ": "; 
   if(index($2,"{")>0) {print $2 |"jq -C ."; close("jq -C .")} 
   else {print $2;}}' | less -R
```

## Mostrar Configuración de Copia de seguridad {/* #show-backup-settings */}

```bash
./scripts/show-backup-settings.sh [database_path]
```

Muestra el contenido del valor `backup_settings` en la tabla de configuraciones en una tabla con formato. Es útil para depurar la Configuración de notificaciones. Ruta de la base de datos Predeterminada: `data/backups.db`.
