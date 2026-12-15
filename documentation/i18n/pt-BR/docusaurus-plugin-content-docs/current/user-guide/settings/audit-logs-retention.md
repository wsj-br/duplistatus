# Retenção de log de auditoria {/* #audit-log-retention */}

Configure por quanto tempo os logs de auditoria são retidos antes da limpeza automática.

![Retenção de log de auditoria](../../assets/screen-settings-audit-retention.png)

| Configuração | Descrição | Valor Padrão |
|:-------|:-----------|:-------------|
| **Retenção (dias)** | Número de dias para reter logs de auditoria antes da exclusão automática | **90 dias** |

## Configurações de retenção {/* #retention-settings */}

- **Intervalo**: 30 a 365 dias
- **Limpeza automática**: Executada diariamente às 02:00 UTC (não configurável)
- **Limpeza manual**: Disponível via API para administradores (consulte [Cleanup Audit Logs](../../api-reference/administration-apis.md#cleanup-audit-logs---apiaudit-logcleanup))
