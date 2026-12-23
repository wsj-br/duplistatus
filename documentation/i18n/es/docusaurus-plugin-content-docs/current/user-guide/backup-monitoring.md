import { ZoomMermaid } from '@site/src/components/ZoomMermaid';

# Supervisión de copia de seguridad {/* #backup-monitoring */}

La función de supervisión de copia de seguridad le permite realizar un seguimiento y recibir alertas sobre las copias de seguridad que están atrasadas. Las notificaciones pueden realizarse a través de NTFY o Correo electrónico.

En la interfaz de usuario, las copias de seguridad atrasadas se muestran con un icono de Advertencia . Al pasar el cursor sobre el icono, se muestran los Detalles de la copia de seguridad atrasada, incluida la Últ. copia de seguridad, el Intervalo esperado, el periodo de tolerancia y la hora prevista de la siguiente copia de seguridad.

## Proceso de Comprobar atrasada {/* #overdue-check-process */}

**Cómo funciona:**

| **Paso** | **Valor**                  | **Descripción**                                   | **Ejemplo**        |
|:--------:|:---------------------------|:--------------------------------------------------|:-------------------|
|    1     | **Últ. copia de seguridad**            | La Marca de tiempo de la última copia de seguridad correcta.      | `2024-01-01 08:00` |
|    2     | **Intervalo esperado**      | La frecuencia de copia de seguridad configurada.                  | `1 day`            |
|    3     | **Copia de seguridad siguiente calculada** | **Últ. copia de seguridad** + **Intervalo esperado**           | `2024-01-02 08:00` |
|    4     | **Tolerancia**              | El periodo de gracia configurado (hora adicional permitida). | `1 hour`           |
|    5     | **Copia de seguridad siguiente esperada**   | **Copia de seguridad siguiente calculada** + **Tolerancia**        | `2024-01-02 09:00` |

Una copia de seguridad se considera **atrasada** si la hora actual es posterior a la hora de la **Copia de seguridad siguiente esperada**.

<ZoomMermaid>

```mermaid
gantt
    title Backup Schedule Timeline with Tolerance
    dateFormat  YYYY-MM-DD HH:mm
    axisFormat %m/%d %H:%M

    Last Backup Received    :done, last-backup, 2024-01-01 08:00, 0.5h

    Interval                :active, interval, 2024-01-01 08:00, 24h
    Calculated Next Backup                :milestone, expected, 2024-01-02 08:00, 0h
    Tolerance Period        :active, tolerance period, 2024-01-02 08:00, 1h

    Expected Next Backup               :milestone, adjusted, 2024-01-02 09:00, 0h

    Check 1 : milestone, deadline, 2024-01-01 21:00, 0h
    Check 2 : milestone, deadline, 2024-01-02 08:30, 0h
    Check 3 : milestone, deadline, 2024-01-02 10:00, 0h

```

</ZoomMermaid>

**Ejemplos basados en la línea de tiempo anterior:**

- A las `2024-01-01 21:00` (🔹Check 1), la copia de seguridad está **a tiempo**.
- A las `2024-01-02 08:30` (🔹Check 2), la copia de seguridad está **a tiempo**, ya que todavía se encuentra dentro del periodo de tolerancia.
- A las `2024-01-02 10:00` (🔹Check 3), la copia de seguridad está **atrasada**, ya que es posterior a la hora de la **Copia de seguridad siguiente esperada**.

## Comprobaciones periódicas {/* #periodic-checks */}

**duplistatus** realiza comprobaciones periódicas de las copias de seguridad atrasadas a intervalos configurables. El intervalo predeterminado es 10 minutos, pero puede configurarlo en [Configuración → Supervisión de copia de seguridad](settings/backup-monitoring-settings.md).

## Configuración automática {/* #automatic-configuration */}

Cuando recopila registros de copia de seguridad de un Servidor duplicati, **duplistatus** automáticamente:

- Extrae la programación de copia de seguridad de la Configuración de duplicati
- Actualiza los intervalos de supervisión de copia de seguridad para que coincidan exactamente
- Sincroniza los Días de la semana permitidos y las horas programadas
- Conserva sus preferencias de notificaciones

:::tip
Para obtener los mejores resultados, recopile registros de copia de seguridad después de cambiar los intervalos de las tareas de copia de seguridad en su Servidor duplicati. Esto garantiza que **duplistatus** permanezca sincronizado con su Configuración Actual.
:::

Revise la sección [Supervisión de copia de seguridad](settings/backup-monitoring-settings.md) para ver opciones de configuración detalladas.
