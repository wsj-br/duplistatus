import { ZoomMermaid } from '@site/src/components/ZoomMermaid';

# Monitoramento de backup {/* #backup-monitoring */}

O recurso de monitoramento de backup permite rastrear e receber alertas sobre backups que estão atrasados. As notificações podem ser feitas via NTFY ou E-mail.

Na interface do usuário, os backups atrasados são exibidos com um ícone de aviso. Passar o mouse sobre o ícone exibe os detalhes do backup atrasado, incluindo a hora do últ. backup, a hora esperada do backup, o período de tolerância e a próxima hora esperada do backup.

## Processo de verificação de atraso {/* #overdue-check-process */}

**Como funciona:**

| **Passo** | **Valor**                  | **Descrição**                                   | **Exemplo**        |
|:--------:|:---------------------------|:--------------------------------------------------|:-------------------|
|    1     | **Últ. backup**            | O timestamp do último backup bem-sucedido.      | `2024-01-01 08:00` |
|    2     | **Intervalo esperado**      | A frequência de Backup configurada.                  | `1 day`            |
|    3     | **Próximo Backup Calculado** | `Last Backup` + `Expected Interval`               | `2024-01-02 08:00` |
|    4     | **Tolerância**              | O período de carência configurado (hora extra permitida). | `1 hour`           |
|    5     | **Próximo backup esperado**   | `Calculated Next Backup` + `Tolerance`            | `2024-01-02 09:00` |

Um backup é considerado **atrasado** se a hora atual for posterior à hora de `Expected Next Backup`.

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

**Exemplos baseados na linha do tempo acima:**

- Às `2024-01-01 21:00` (🔹Check 1), o backup está **no prazo**.
- Às `2024-01-02 08:30` (🔹Check 2), o backup está **no prazo**, pois ainda está dentro do período de tolerância.
- Às `2024-01-02 10:00` (🔹Check 3), o backup está **atrasado**, pois é após a hora de `Expected Next Backup`.

## Verificações periódicas {/* #periodic-checks */}

O **duplistatus** realiza verificações periódicas de backups atrasados em intervalos configuráveis. O intervalo padrão é 20 minutos, mas você pode configurá-lo em [Configurações → Monitoramento de backup](settings/backup-monitoring-settings.md).

## Configuração automática {/* #automatic-configuration */}

Ao coletar logs de backup de um servidor duplicati, o **duplistatus** automaticamente:

- Extrai o agendamento de backup da Configuração do duplicati
- Atualiza os intervalos de monitoramento de backup para corresponderem exatamente
- Sincroniza os Dias da semana permitidos e os horários agendados
- Preserva suas preferências de notificação

:::tip
Para obter melhores resultados, Coletar logs de backup após alterar os intervalos de trabalho de backup no seu servidor duplicati. Isso garante que o **duplistatus** permaneça sincronizado com sua configuração Atual.
:::

Revise a seção [Configurações de Monitoramento de backup](settings/backup-monitoring-settings.md) para opções de configuração detalhadas.
