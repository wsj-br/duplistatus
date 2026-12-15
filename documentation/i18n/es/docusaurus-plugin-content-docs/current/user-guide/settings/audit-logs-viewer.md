# Registro de auditoría {/* #audit-logs */}

El registro de auditoría proporciona un historial completo de todos los cambios del sistema y las acciones de usuario en **duplistatus**. Esto ayuda a realizar un seguimiento de los cambios de configuración, las actividades de los usuarios y las operaciones del sistema con fines de seguridad y resolución de problemas.

![Registro de auditoría](../../assets/screen-settings-audit.png)

## Visor de registros de auditoría {/* #audit-log-viewer */}

El visor de registros de auditoría muestra una lista cronológica de todos los eventos registrados con la siguiente información:

- **Marca de tiempo**: Cuándo ocurrió el evento
- **Usuario**: El nombre de usuario que realizó la acción (o "Sistema" para acciones automatizadas)
- **Acción**: La acción específica que se realizó
- **Categoría**: La categoría de la acción (Autenticación, Gestión de usuarios, Configuración, Operaciones de copia de seguridad, Gestión del servidor, Operaciones del sistema)
- **Estado**: Si la acción se realizó correctamente o dio Error
- **Destino**: El objeto que se vio afectado (si corresponde)
- **Detalles**: Información adicional sobre la acción

### Visualización de los detalles del registro {/* #viewing-log-details */}

Haga clic en el icono de ojo <IconButton icon="lucide:eye" /> junto a cualquier entrada de registro para ver información detallada, que incluye:
- Marca de tiempo completa
- Información del usuario
- Detalles completos de la acción (por ejemplo: campos modificados, estadísticas, etc.)
- Dirección IP y Agente de usuario
- Mensajes de Error (si la acción falló)

### Exportación de registros de auditoría {/* #exporting-audit-logs */}

Puede exportar los registros de auditoría filtrados en dos formatos:

| Botón | Descripción |
|:------|:-----------|
| <IconButton icon="lucide:download" label="CSV"/> | Exportar registros como un archivo CSV para análisis en hojas de cálculo |
| <IconButton icon="lucide:download" label="JSON"/> | Exportar registros como un archivo JSON para análisis programático |

:::note
Las exportaciones incluyen solo los registros visibles actualmente según sus filtros activos. Para exportar Todos los registros, primero debe Borrar todo los filtros.
:::
