# Logs de auditoria {/* #audit-logs */}

O Log de auditoria registra eventos como logins, alterações no Grupo de servidores, atualizações de configuração e entregas do Resumo diário. Use-o para investigar alterações e solucionar problemas nas operações do Sistema. Ele não registra todas as interações com a interface.

![Log de auditoria](../../assets/screen-settings-audit.png)

## Visualizador de Log de Auditoria {/* #audit-log-viewer */}

O visualizador de log de auditoria exibe uma lista cronológica de todos os eventos registrados com as seguintes informações:

- **Data/Hora**: Quando o evento ocorreu
- **Usuário**: O Nome de usuário que realizou a ação (ou "Sistema" para ações automatizadas)
- **Ações**: A ação específica que foi realizada
- **Categoria**: A Categoria da ação (Autenticação, Gerenciamento de usuários, Configuração, Operações de Backup, Gerenciamento de Servidor, Operações de Sistema)
- **Status**: Se a ação teve êxito ou Falha
- **Destino**: O objeto que foi afetado (se aplicável)
- **Detalhes**: Informações adicionais sobre a ação

### Visualizando Detalhes do Log {/* #viewing-log-details */}

Clique no ícone de olho <IconButton icon="lucide:eye" /> ao lado de qualquer entrada de log para visualizar informações detalhadas, incluindo:
- Data/Hora completa
- Informações do Usuário
- Detalhes completos da ação (por exemplo: campos alterados, Estatísticas, etc.)
- Endereço IP e User Agent
- Mensagens de erro (se a ação falhou)

### Exportando Logs de auditoria {/* #exporting-audit-logs */}

Você pode exportar logs de auditoria filtrados em dois formatos:

| Botão | Descrição |
|:------|:-----------|
| <IconButton icon="lucide:download" label="CSV"/> | Exportar logs como um arquivo CSV para análise em planilha |
| <IconButton icon="lucide:download" label="JSON"/> | Exportar logs como um arquivo JSON para análise programática |

:::note
As exportações incluem apenas os logs visíveis no momento com base nos seus filtros ativos. Para exportar Todos os logs, primeiro use Limpar tudo nos filtros.
:::
