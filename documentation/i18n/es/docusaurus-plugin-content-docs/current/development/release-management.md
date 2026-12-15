# Gestión de versiones {/* #release-management */}

## Versionado (Versionado semántico) {/* #versioning-semantic-versioning */}

El proyecto sigue el Versionado semántico (SemVer) con el formato `MAJOR.MINOR.PATCH`:

- **MAJOR** (versión principal) (x.0.0): Cuándo realiza cambios incompatibles en la API
- **MINOR** (versión secundaria) (0.x.0): Cuándo añade funcionalidad de manera compatible con versiones anteriores
- **PATCH** (versión de parche) (0.0.x): Cuándo realiza correcciones de errores compatibles con versiones anteriores

## Lista de comprobación previa al lanzamiento {/* #pre-release-checklist */}

Antes de lanzar una nueva versión, asegúrese de haber completado lo siguiente:

- [ ] Todos los cambios están confirmados (committed) y enviados (pushed) a la rama `vMAJOR.MINOR.x`.
- [ ] El Número de Versión está actualizado en `package.json` (use `scripts/update-version.sh` para sincronizarlo en todos los Archivos).
- [ ] Todos los tests pasan (en modo devel, local, docker y podman). 
- [ ] Inicie un contenedor Docker con `pnpm docker:up` y ejecute `scripts/compare-versions.sh` para verificar la coherencia de la versión entre el entorno de desarrollo y el contenedor Docker (requiere que el contenedor Docker esté en ejecución). Este script compara las versiones de SQLite solo por versión principal (p. ej., 3.45.1 y 3.51.1 se consideran compatibles) y compara las versiones de Node, npm y duplistatus de forma exacta.
- [ ] La documentación está al día, actualice las capturas de pantalla (use `pnpm take-screenshots`)
- [ ] Las notas de la versión están preparadas en `documentation/docs/release-notes/VERSION.md`.
- [ ] Ejecute `pnpm release:github:dry` para Actualizar `README.md`, `README_dockerhub.md` y `RELEASE_NOTES_github_VERSION.md` desde `documentation/docs/intro.md`. Confirme `README.md` si cambia y, a continuación, vuelva a ejecutar la simulación (dry-run) hasta que el árbol de trabajo permanezca limpio.

## Resumen del proceso de lanzamiento {/* #release-process-overview */}

El proceso de lanzamiento recomendado utiliza **GitHub Pull Requests and Releases** (ver más abajo). Esto proporciona una mejor visibilidad, capacidades de revisión y activa automáticamente las compilaciones de imágenes de Docker. El método de línea de comandos está disponible como alternativa.

## Método 1: GitHub Pull Request and Release (Recomendado) {/* #method-1-github-pull-request-and-release-recommended */}

Este es el método preferido ya que proporciona una mejor trazabilidad y activa automáticamente las compilaciones de Docker.

### Paso 1: Crear una Pull Request {/* #step-1-create-pull-request */}

1. Navegue al [repositorio de duplistatus](https://github.com/wsj-br/duplistatus) en GitHub.
2. Haga clic en la pestaña **"Pull requests"**.
3. Haga clic en **"New pull request."**
4. Establezca la **base branch** en `master` y la **compare branch** en `vMAJOR.MINOR.x`.
5. Revise la vista previa de los cambios para asegurarse de que todo sea correcto.
6. Haga clic en **"Create pull request"**.
7. Añada un título descriptivo (p. ej., "Release v1.2.0") y una descripción que resuma los cambios.
8. Haga clic de nuevo en **"Create pull request"**.

### Paso 2: Fusionar la Pull Request {/* #step-2-merge-the-pull-request */}

Después de revisar la pull request:

1. Si no hay conflictos, haga clic en el botón verde **"Merge pull request"**.
2. Elija su estrategia de fusión (normalmente "Create a merge commit").
3. Confirme la fusión.

### Paso 3: Crear un GitHub Release {/* #step-3-create-github-release */}

Una vez completada la fusión, cree un GitHub release:

1. Vaya al [repositorio duplistatus](https://github.com/wsj-br/duplistatus) en GitHub.
2. Diríjase a la sección **"Releases"** (o haga clic en "Releases" en la barra lateral derecha).
3. Haga clic en **"Draft a new release."**
4. En el campo **"Choose a tag"**, escriba su nuevo Número de Versión con el formato `vMAJOR.MINOR.PATCH` (p. ej., `v1.2.0`). Esto creará una nueva etiqueta.
5. Seleccione `master` como la rama de Destino.
6. Añada un **Título** de versión (p. ej., "Release v1.2.0").
7. Añada una **Descripción** que documente los cambios en esta Versión. Puede:
   - Copiar el contenido de `RELEASE_NOTES_github_VERSION.md` (generado por `scripts/generate-readme-from-intro.sh`)
   - O hacer referencia a las notas de la versión de `documentation/docs/release-notes/` (pero tenga en cuenta que los enlaces de tipo Relativo no funcionarán en las versiones de GitHub)
8. Haga clic en **"Publish release."**

**Lo que sucede de forma automática:**
- Se crea una nueva etiqueta Git
- Se activa el flujo de trabajo "Build and Publish Docker Image"
- Se crean imágenes de Docker para arquitecturas AMD64 y ARM64
- Las imágenes se envían a:
  - Docker Hub: `wsjbr/duplistatus:VERSION` y `wsjbr/duplistatus:latest` (si esta es la versión más reciente)
  - GitHub Container Registry: `ghcr.io/wsj-br/duplistatus:VERSION` y `ghcr.io/wsj-br/duplistatus:latest` (si esta es la versión más reciente)

## Método 2: Línea de comandos (Alternativa) {/* #method-2-command-line-alternative */}

Desde la confirmación (commit) que debe publicarse (normalmente `master`, ya enviada), con un árbol de trabajo limpio y `documentation/docs/release-notes/VERSION.md` en su lugar:

```bash
pnpm release:github:dry   # regenerate README.md and GitHub notes; stop if tracked files changed
pnpm release:github       # refresh GitHub notes only, tag vVERSION at HEAD, publish the release, and deploy the docs
```

`pnpm release:github:dry` ejecuta `scripts/generate-readme-from-intro.sh`. Esto reescribe `README.md` y `RELEASE_NOTES_github_VERSION.md` ignorados por git (enlaces absolutos para el cuerpo de la versión de GitHub). Si los Archivos rastreados cambian, la ejecución de prueba (dry-run) se detiene para que pueda confirmarlos (normalmente la insignia de versión en `README.md`) y volver a ejecutar la ejecución de prueba.

`pnpm release:github` no reescribe `README.md`. Solo actualiza el archivo de notas ignorado por git, etiqueta `vVERSION` en HEAD y publica la versión. La publicación inicia el flujo de trabajo de la imagen de Docker. El script ejecuta entonces `pnpm run deploy` en `documentation/` para iniciar el flujo de trabajo de GitHub Acciones **Deploy documentation**, que compila el sitio Docusaurus y lo publica en GitHub Pages. Si la etiqueta `vVERSION` o esa versión de GitHub ya existen, el script las elimina y vuelve a crear la etiqueta en el HEAD Actual. Pase `--verify-clean=false` para omitir las comprobaciones de árbol limpio.

Los pasos siguientes son las mismas operaciones ejecutadas manualmente.

### Step 1: Actualizar la rama principal local {/* #step-1-update-local-master-branch */}

Asegúrese de que su rama local `master` esté actualizada:

```bash
# Checkout the master branch
git checkout master

# Pull the latest changes from the remote repository
git pull origin master
```

### Step 2: Fusionar la rama de desarrollo {/* #step-2-merge-development-branch */}

Fusionar la rama `vMAJOR.MINOR.x` en `master`:

```bash
# Merge the vMAJOR.MINOR.x branch into master
git merge vMAJOR.MINOR.x
```

Si hay **conflictos de fusión**, resuélvalos manualmente:
1. Editar los Archivos en conflicto
2. Preparar los Archivos resueltos: `git add <file>`
3. Completar la fusión: `git commit`

### Step 3: Etiquetar la versión {/* #step-3-tag-the-release */}

Crear una etiqueta anotada para la nueva Versión:

```bash
# Create an annotated tag for the new version
git tag -a vMAJOR.MINOR.PATCH -m "Release vMAJOR.MINOR.PATCH - Brief description"
```

El indicador `-a` crea una etiqueta anotada (recomendado para versiones), y el indicador `-m` añade un mensaje.

### Step 4: Enviar a GitHub {/* #step-4-push-to-github */}

Enviar tanto la rama `master` actualizada como la nueva etiqueta:

```bash
# Push the updated master branch
git push origin master

# Push the new tag
git push origin vMAJOR.MINOR.PATCH
```

Alternativamente, enviar todas las etiquetas a la vez: `git push --tags`

### Paso 5: Crear una versión de GitHub {/* #step-5-create-github-release */}

Después de enviar la etiqueta (tag), cree una versión de GitHub (consulte el Método 1, Paso 3) para activar el flujo de trabajo de compilación de Docker.

## Compilación manual de la imagen de Docker {/* #manual-docker-image-build */}

Para activar manualmente el flujo de trabajo de compilación de la imagen de Docker sin crear una versión:

1. Navegue al [repositorio de duplistatus](https://github.com/wsj-br/duplistatus) en GitHub.
2. Haga clic en la pestaña **"Acciones"**.
3. Seleccione el flujo de trabajo **"Build and Publish Docker Image"**.
4. Haga clic en **"Run workflow"**.
5. Seleccione la rama desde la que realizar la compilación (normalmente `master`).
6. Haga clic en **"Run workflow"** de nuevo.

**Nota:** Las compilaciones manuales no etiquetarán automáticamente las imágenes como `latest` a menos que el flujo de trabajo determine que es la versión más reciente.

## Publicación de la documentación {/* #releasing-documentation */}

La documentación está alojada en [GitHub Pages](https://wsj-br.github.io/duplistatus/). `pnpm release:github` la despliega después de publicar la versión de GitHub. Para actualizar el sitio entre versiones de la aplicación, siga estos pasos:

### Requisitos previos {/* #prerequisites */}

1. Autentique la CLI de GitHub (`gh auth login`) para que pueda iniciar flujos de trabajo.
2. En **Configuración → Pages** del repositorio, establezca **Source** en **GitHub Actions** (no en Deploy from a branch).

### Desplegar documentación {/* #deploy-documentation */}

1. Navegue al directorio `documentation`:

```bash
cd documentation
```

2. Asegúrese de que todos los cambios en la documentación estén confirmados y enviados a `master`.

3. Compile y despliegue la documentación:

```bash
pnpm run deploy
```

Este comando:
- Iniciará el flujo de trabajo **Deploy documentation** en `master`
- Compilará el sitio de Docusaurus en Node 24
- Lo publicará en GitHub Pages en [https://wsj-br.github.io/duplistatus/](https://wsj-br.github.io/duplistatus/)

### Cuándo desplegar la documentación {/* #when-to-deploy-documentation */}

Despliegue las actualizaciones de la documentación:
- Después de fusionar los cambios de documentación en `master`
- Al publicar una nueva Versión (si se actualizó la documentación)
- Después de mejoras significativas en la documentación

**Nota:** El despliegue de la documentación es independiente de las versiones de la aplicación. Puede desplegar la documentación varias veces entre versiones de la aplicación.

### Preparación de las notas de la versión para GitHub {/* #preparing-release-notes-for-github */}

El script `generate-readme-from-intro.sh` genera automáticamente las notas de la versión de GitHub al ejecutarse. Lee las notas de la versión de `documentation/docs/release-notes/VERSION.md` (donde la Versión se extrae de `package.json`) y crea `RELEASE_NOTES_github_VERSION.md` en la raíz del proyecto.

**Ejemplo:**

```bash
# This will generate README.md, README_dockerhub.md, and RELEASE_NOTES_github_VERSION.md
./scripts/generate-readme-from-intro.sh
```

El archivo de notas de la versión generado se puede copiar y pegar directamente en la Descripción de la versión de GitHub. Todos los enlaces e imágenes funcionarán correctamente en el contexto de la versión de GitHub.

**Nota:** El archivo generado es temporal y se puede eliminar después de crear la versión de GitHub. Se recomienda Añadir `RELEASE_NOTES_github_*.md` a `.gitignore` si no desea confirmar estos Archivos.

### Actualizar README.md {/* #update-readmemd */}

Si ha realizado cambios en `documentation/docs/intro.md`, vuelva a generar `README.md` del repositorio. Antes de una versión de GitHub, `pnpm release:github:dry` ejecuta el mismo script y también reescribe `RELEASE_NOTES_github_VERSION.md`:

```bash
./scripts/generate-readme-from-intro.sh
# or, as the release preflight:
pnpm release:github:dry
```

Este script:
- Extrae la versión de `package.json`
- Genera `README.md` a partir de `documentation/docs/intro.md` (convierte las advertencias de Docusaurus en alertas al estilo de GitHub, convierte enlaces e imágenes)
- Crea `README_dockerhub.md` para Docker Hub (con formato compatible con Docker Hub)
- Genera `RELEASE_NOTES_github_VERSION.md` a partir de `documentation/docs/release-notes/VERSION.md` (convierte enlaces e imágenes en URL absolutas)
- Actualiza la tabla de contenido usando `doctoc`

Confirme y envíe el `README.md` actualizado junto con su versión.
