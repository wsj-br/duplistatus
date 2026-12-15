# Configuración de seguridad {/* #security-configuration */}

La protección de **duplistatus** en producción se realiza por capas, y cada capa es opcional. Todas las funciones descritas aquí están Desactivado de forma predeterminada, por lo que una instalación nueva sigue funcionando hasta que decida Habilitar alguna. Existen tres capas independientes:

- **Claves API** — secretos con Ámbito para las API de Subir y Lectura externas; suele ser el primer paso más sencillo en un homelab
- **Lista blanca de IP** — restricciones CIDR en la Interfaz de administración, las API externas o ambas
- **Proxy inverso HTTPS** — tráfico cifrado, con el Puerto `9666` mantenido fuera de la red pública de Internet

## Orden recomendado {/* #recommended-order */}

1. Mantenga el Puerto `9666` fuera de la red pública: vincule la aplicación a localhost o a una red privada.
2. Cree [Claves API](#api-keys) y Habilitar **Requerir claves API para API externas**. Esto funciona sin un proxy inverso y es el primer paso más sencillo.
3. Sirva **duplistatus** a través de un [proxy inverso con HTTPS](#https-with-a-reverse-proxy).
4. Añada la dirección de conexión del proxy a **Proxies de confianza** (o `IP_TRUSTED_PROXIES`) si pretende utilizar listas blancas.
5. Opcionalmente, Habilitar las [Lista blanca de IP](#ip-allowlist) de administración y externas, utilizando **IP detectada** y las sugerencias de IP recientes para evitar bloquear su propio acceso.

## Restringir el acceso con Claves API y Lista blanca de IP {/* #restrict-access-with-api-keys-and-ip-allowlists */}

Estas dos funciones de Configuración limitan quién puede acceder al panel y a las API de datos externas. Son independientes: cuando ambas están Activado, una solicitud debe superar **ambos** controles.

### Claves API {/* #api-keys */}

[Claves API](../user-guide/settings/api-keys-settings.md) son la protección más sencilla de añadir, especialmente en un homelab. Cree secretos con Ámbito para las subidas de duplicati y los widgets de Homepage, y luego requiéralos; no se necesita un proxy inverso ni planificación CIDR.

| Ámbito | Endpoints |
|-------|-----------|
| Subir | `POST /api/upload` |
| Lectura | `GET /api/summary`, `GET /api/lastbackup/:id`, `GET /api/lastbackups/:id` |

Cree al menos una clave de subida y una clave de lectura **antes** de activar **Requerir claves API para API externas**. De lo contrario, las subidas de duplicati y los widgets de Homepage dejarán de funcionar tan pronto como se habilite el interruptor.

duplicati no puede incluir encabezados Personalizado en sus solicitudes, por lo que debe proporcionar su clave API añadiendo `?api_key=…` a la URL del informe. Nota que el uso de la cadena de consulta expone la clave API en los registros de acceso del proxy inverso. Para otros clientes que admiten encabezados Personalizado, se recomienda utilizar el encabezado `X-Api-Key` o el encabezado `Authorization: Bearer` en su lugar para mayor seguridad.

El límite de tamaño de subida y los límites de tasa por IP en la misma Página de Configuración se aplican incluso mientras las claves son opcionales. Las Claves API protegen solo las API de datos externas; no restringen la Interfaz de administración, que está protegida por el inicio de sesión y, opcionalmente, por la Lista blanca de IP de administración.

### Lista blanca de IP {/* #ip-allowlist */}

[Lista blanca de IP](../user-guide/settings/ip-allowlist-settings.md) proporciona dos listas CIDR separadas, ambas Desactivado de forma predeterminada:

- **Interfaz de administración** — páginas, inicio de sesión, CSRF y API de sesión
- **API externas** — `/api/upload`, `/api/summary` y `/api/lastbackup*`
- **Salud y ping** — `/api/health` y `/api/ping` permanecen públicos mientras ambas listas están Desactivado. Cuando cualquiera de las listas está Activado, aceptan loopback más CIDR de la lista de administración **o** externa, y los clientes que no son loopback tienen una tasa limitada. Los límites a nivel de aplicación no detienen una inundación de conexiones volumétricas; añada `limit_req` / Caddy `rate_limit` en el proxy inverso si la instancia está expuesta a Internet.

Antes de Habilitar cualquier lista, Comprobar **IP detectada** en **Configuración → Lista blanca de IP** y compare la **IP del par** con la **IP de la lista blanca**. Use **Añadir IP actual** o las sugerencias de IP recientes para no quedar Bloqueado. Los pasos de recuperación están en [Locked Out by IP Allowlist](../user-guide/troubleshooting.md#locked-out-by-ip-allowlist).

Si **duplistatus** se encuentra detrás de un proxy inverso, Configurar **Proxies de confianza** primero (consulte [Trusted proxies for IP allowlists](#trusted-proxies-for-ip-allowlists) a continuación). Sin esto, las decisiones de la lista blanca se toman con respecto a la dirección del proxy en lugar de la del cliente.

## HTTPS con un proxy inverso {/* #https-with-a-reverse-proxy */}

Para implementaciones en producción, sirva **duplistatus** mediante HTTPS detrás de un proxy inverso. Los ejemplos a continuación cubren dos opciones populares.

### Opción 1: Nginx con Certbot (Let's Encrypt) {/* #option-1-nginx-with-certbot-lets-encrypt */}

[Nginx](https://nginx.org/) es un servidor web ampliamente utilizado que puede actuar como proxy inverso, y [Certbot](https://certbot.eff.org/) emite certificados TLS gratuitos de Let's Encrypt.

**Requisitos previos:**

- Un nombre de dominio cuyo registro DNS A (o AAAA) apunte a su servidor
- Nginx instalado en su Sistema
- Certbot instalado para su sistema operativo

**Paso 1: Instalar Nginx y Certbot**

En Ubuntu/Debian:

```bash
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx
```

**Paso 2: Crear la Configuración de Nginx**

Cree `/etc/nginx/sites-available/duplistatus`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Nginx defaults to 1 MB. Keep this at or above database restore (200 MB)
    # and the upload limit on Settings → API Keys (5 MB by default).
    client_max_body_size 256m;

    location / {
        proxy_pass http://localhost:9666;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Este ejemplo **sobrescribe** `X-Forwarded-For` y `X-Real-IP` con `$remote_addr`. No utilice `$proxy_add_x_forwarded_for` en su lugar: añade contenido a lo que el cliente envió, dejando valores controlados por el cliente en una cabecera de la que dependen las listas de permitidos.

**Paso 3: Habilitar el sitio y obtener el certificado**

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/duplistatus /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Obtain the TLS certificate
sudo certbot --nginx -d your-domain.com
```

Certbot añade la Configuración de TLS a su configuración de Nginx y redirige HTTP a HTTPS. También instala un temporizador de renovación, que puede verificar con:

```bash
sudo certbot renew --dry-run
```

**Documentación:**

- [Documentación de Nginx](https://nginx.org/en/docs/)
- [Documentación de Certbot](https://certbot.eff.org/instructions)
- [Documentación de Let's Encrypt](https://letsencrypt.org/docs/)

### Opción 2: Caddy {/* #option-2-caddy */}

[Caddy](https://caddyserver.com/) es un servidor web moderno que obtiene y renueva certificados TLS automáticamente, lo que elimina la mayor parte del trabajo de gestión de certificados.

**Requisitos previos:**

- Un nombre de dominio cuyo registro DNS A (o AAAA) apunte a su servidor
- Caddy instalado en su Sistema

**Paso 1: Instalar Caddy**

Siga la [guía oficial de instalación](https://caddyserver.com/docs/install) para su sistema operativo.

**Paso 2: Crear el Caddyfile**

Las instalaciones de paquetes leen `/etc/caddy/Caddyfile`. Establezca su contenido en:

```caddy
your-domain.com {
    reverse_proxy localhost:9666
}
```

La directiva `reverse_proxy` de Caddy establece las cabeceras de IP del cliente por usted. Aun así, debe incluir la dirección de conexión del proxy en **Proxies de confianza** cuando utilice listas blancas de IP (consulte [abajo](#trusted-proxies-for-ip-allowlists)).

**Paso 3: Iniciar o recargar Caddy**

Si instaló Caddy desde un paquete, aplique la configuración a través del servicio gestionado:

```bash
sudo systemctl reload caddy
```

Para ejecutar Caddy manualmente —por ejemplo, desde un Caddyfile en el directorio actual—, detenga primero el servicio gestionado para liberar los puertos 80 y 443, y luego ejecute:

```bash
sudo caddy run --config Caddyfile
```

Caddy obtiene el certificado la primera vez que sirve el sitio y lo renueva antes de su vencimiento.

**Documentación:**

- [Documentación de Caddy](https://caddyserver.com/docs/)
- [Guía de proxy inverso de Caddy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy)

### Proxies de confianza para listas blancas de IP {/* #trusted-proxies-for-ip-allowlists */}

Vincule **duplistatus** a localhost o a una red privada para que el proxy inverso sea el único oyente público. El puerto `9666` nunca debe ser accesible desde Internet.

Cuando las [listas blancas de IP](../user-guide/settings/ip-allowlist-settings.md) están habilitadas, incluya el proxy en **Proxies de confianza** (o establezca `IP_TRUSTED_PROXIES`). La aplicación respeta `X-Forwarded-For` y `X-Real-IP` solo cuando la dirección de conexión es un proxy de confianza; de lo contrario, los ignora.

- Configure el proxy para **sobrescribir** esas cabeceras con la dirección del cliente que se conecta, como en el ejemplo de Nginx anterior. No añada al final.
- Cuando el proxy se ejecuta en el host y **duplistatus** se ejecuta en un contenedor, la **IP del par** suele ser la puerta de enlace del puente de Docker (por ejemplo, `172.17.0.1`). Ponga esa dirección o CIDR en **Proxies de confianza**, y ponga los CIDR reales del cliente en la lista blanca administrativa o externa.
- Antes de habilitar una lista blanca, abra **Configuración → Lista blanca de IP** y compruebe la **IP detectada**: la **IP del par** debe ser el proxy (o la puerta de enlace del puente) y la **IP de la lista blanca** debe ser el cliente. Si la IP de la lista blanca sigue mostrando el proxy, la configuración del proxy de confianza aún no es correcta.

### Después de habilitar HTTPS {/* #after-enabling-https */}

:::info[IMPORTANTE]
Actualice la configuración de su servidor duplicati para usar la URL HTTPS:

```bash
--send-http-json-urls=https://your-domain.com/api/upload
```

Añada `?api_key=YOUR_UPLOAD_KEY` si se requieren Claves API. En versiones de duplicati anteriores a la 2.0.9.106, utilice `--send-http-url=https://your-domain.com/api/upload` junto con `--send-http-result-output-format=Json`. Consulte [Configuración del servidor duplicati](duplicati-server-configuration.md).
:::

:::tip

- Reemplace `your-domain.com` con su propio dominio en todos los ejemplos.
- Confirme que el registro DNS A (o AAAA) del dominio se resuelve en su servidor antes de solicitar un certificado.
- Ambas opciones renuevan los certificados automáticamente: Certbot a través de su temporizador systemd, Caddy a través de su gestor de certificados integrado.
- Restrinja el firewall del host al puerto 443, y mantenga `80` y `9666` cerrados al exterior.
:::
