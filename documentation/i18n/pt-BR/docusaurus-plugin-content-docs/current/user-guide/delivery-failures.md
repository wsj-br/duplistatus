# Falhas de entrega {/* #delivery-failures */}

Um botão <IconButton icon="lucide:siren" tone="alert" /> com um tom vermelho suave aparece na [Barra de ferramentas do aplicativo](overview.md#application-toolbar) para administradores enquanto a entrega por e-mail ou NTFY estiver falhando. Ele permanece oculto quando ambos os canais estão íntegros e não é exibido na página de login. Usuários comuns não o veem.

![Falhas de entrega](../assets/screen-delivery-failures.png)

Abra o botão para ver um cartão por canal com falha (E-mail, NTFY), não uma linha para cada entrada de auditoria. Cada cartão mostra:

- O erro e um **Erro original** em monoespaçado quando a resposta SMTP foi registrada
- O Host SMTP ou o Tópico NTFY
- A Hora da últ. falha
- Quantas entregas falharam desde o últ. sucesso ou desde que você limpou esse canal pela última vez

**Abrir configurações de E-mail** leva para [Configurações → E-mail](settings/email-settings.md). **Abrir configurações do NTFY** leva para [Configurações → NTFY](settings/ntfy-settings.md).

**Fechar** apenas descarta o painel. **Limpar** oculta os canais listados até que uma falha mais recente seja registrada, mesmo quando o texto do erro for o mesmo. Uma entrega bem-sucedida posterior mantém o botão oculto. Isso inclui `email_sent`, `notification_sent` e um envio bem-sucedido de [Resumo diário](settings/daily-summary-settings.md) para esse canal.
