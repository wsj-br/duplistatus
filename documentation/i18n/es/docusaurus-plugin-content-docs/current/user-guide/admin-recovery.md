# Recuperación de la cuenta de Administración {/* #admin-account-recovery */}

Recupere el acceso de administrador a **duplistatus** cuando haya perdido su contraseña o se haya bloqueado el acceso a su cuenta. Esta guía cubre el uso del script de recuperación de administración en entornos Docker.

Si el navegador muestra **Access denied** (HTTP 403) antes del formulario de inicio de sesión, la [Lista blanca de IP de administración](settings/ip-allowlist-settings.md) está bloqueando la solicitud. Utilice [Locked Out by IP Allowlist](troubleshooting.md#locked-out-by-ip-allowlist) en lugar de este script.

## Uso del script en Docker {/* #using-the-script-in-docker */}

El Dockerfile incluye el directorio `scripts` y un práctico contenedor de shell.

```bash
# Execute inside the running container using the wrapper
docker exec -it duplistatus /app/admin-recovery <username> <new-password>
```

**Ejemplo:**

```bash
docker exec -it duplistatus /app/admin-recovery admin NewPassword123
```

## Solución de problemas {/* #troubleshooting */}

Si encuentra problemas con el script de recuperación:

1. **Comprobar que el contenedor se está ejecutando**: Comprobar que el contenedor se está ejecutando con `docker ps`
2. **Comprobar la disponibilidad del script**: Verificar que el script existe en el contenedor con `docker exec -it duplistatus ls -la /app/admin-recovery`
3. **Revisar los registros del contenedor**: Comprobar si hay Errores con `docker logs duplistatus`
4. **Verificar el Nombre de usuario**: Asegurarse de que el Nombre de usuario existe en la base de datos
5. **Comprobar el formato de la Contraseña**: Asegurarse de que la Nueva contraseña cumple con Todos los requisitos

Si los problemas persisten, consulte la guía de [Troubleshooting](troubleshooting.md) para obtener más Ayuda.
