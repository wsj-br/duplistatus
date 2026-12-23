# E-mail {/* #email */}

O **duplistatus** oferece suporte ao envio de notificações por e-mail via SMTP como uma alternativa ou complemento às notificações NTFY. A configuração de e-mail agora é gerenciada através da interface web com armazenamento criptografado no banco de dados para maior segurança.

![Configurações de e-mail](../../assets/screen-settings-email.png)

| Configuração                 | Descrição                                                      |
|:------------------------|:-----------------------------------------------------------------|
| **SMTP Server Hostname**    | O servidor SMTP do seu provedor de e-mail (por exemplo, `smtp.gmail.com`).      |
| **Porta do servidor SMTP**    | Número da porta (normalmente `25` para SMTP simples, `587` para STARTTLS ou `465` para SSL/TLS direto). O campo mantém os dígitos que você digita e começa vazio até que um valor seja Salvo. |
| **Tipo de conexão**     | Selecione entre SMTP simples, STARTTLS ou SSL/TLS direto. O padrão é SSL/TLS direto para novas configurações. |
| **Autenticação SMTP** | Alterne para ativar ou desativar a autenticação SMTP. Quando desabilitado, os campos de nome de usuário e senha não são necessários. |
| **Nome de usuário SMTP**       | Seu endereço de e-mail ou nome de usuário (obrigatório quando a autenticação está ativada). |
| **Senha SMTP**       | Sua senha de e-mail ou senha específica do aplicativo (obrigatório quando a autenticação está ativada). |
| **Nome do remetente**         | Nome de exibição mostrado como remetente nas notificações por e-mail (opcional, o padrão é "duplistatus"). |
| **Endereço de remetente** | Endereço de e-mail exibido como o remetente. Obrigatório para conexões SMTP simples ou quando a autenticação está desabilitada. O padrão é o nome de usuário do SMTP quando a autenticação está habilitada. Nota que alguns provedores de e-mail substituirão o **Endereço de remetente** pelo **Nome de usuário do servidor SMTP**. |
| **E-mail do destinatário**     | O endereço de e-mail para receber notificações. Deve estar em um formato de endereço de e-mail válido.

Um ícone verde <IIcon2 icon="lucide:mail" color="green"/> ao lado de **E-mail** na barra lateral significa que suas configurações são válidas. Se o ícone estiver amarelo <IIcon2 icon="lucide:mail" color="yellow"/>, suas configurações não são válidas ou estão não configurado.

O ícone fica verde quando todos os campos obrigatórios estão definidos: Nome do host do servidor SMTP, Porta do servidor SMTP, E-mail do destinatário e (Nome de usuário SMTP + Senha quando a autenticação é necessária) ou (Endereço de remetente quando a autenticação não é necessária).

Quando a configuração não está totalmente configurada, uma caixa de alerta amarela é exibida informando que nenhum e-mail será enviado até que as configurações de e-mail sejam preenchidas corretamente. As caixas de seleção de E-mail na guia [Notificações de backup](backup-notifications-settings.md) também ficarão cinzas e exibirão rótulos "(desabilitado)".

<br/>

## Ações disponíveis {/* #available-actions */}

| Botão                                                           | Descrição                                              |
|:-----------------------------------------------------------------|:---------------------------------------------------------|
| <IconButton label="Salvar Configurações" />                             | Salvar as alterações feitas nas configurações NTFY.              |
| <IconButton icon="lucide:mail" label="Enviar teste"/>         | Envia uma mensagem de e-mail de teste usando a configuração SMTP. O e-mail de teste exibe o nome do host do servidor SMTP, porta, tipo de conexão, status da autenticação, nome de usuário (se aplicável), e-mail do destinatário, endereço de remetente, nome do remetente e Data/Hora do teste. |
| <IconButton icon="lucide:trash-2" label="Excluir Configurações SMTP"/> | Excluir / Limpar a configuração SMTP. Desabilitado enquanto [Resumo diário](daily-summary-settings.md) está ativado, pois esse modo requer e-mail. |

<br/>

:::info[Nota]
  Você deve usar o botão <IconButton icon="lucide:mail" label="Enviar teste"/> para garantir que sua configuração de e-mail funcione antes de depender dela para notificações.

 Mesmo que você veja um ícone verde <IIcon2 icon="lucide:mail" color="green"/> e tudo pareça configurado, os e-mails podem não ser enviados.
 
 O **duplistatus** apenas verifica se suas configurações SMTP estão preenchidas, não se os e-mails podem realmente ser entregues.

 Se a entrega falhar posteriormente, os administradores verão uma sirene vermelha na barra de ferramentas. Consulte [Falhas de entrega](../delivery-failures.md).
:::

<br/>

## Provedores SMTP comuns {/* #common-smtp-providers */}

**Gmail:**

- Host: `smtp.gmail.com`
- Porta: `587` (STARTTLS) ou `465` (SSL/TLS direto)
- Tipo de conexão: STARTTLS para a porta 587, SSL/TLS direto para a porta 465
- Nome de usuário: Seu endereço do Gmail
- Senha: Use uma Senha de aplicativo (não sua senha comum). Gere uma em https://myaccount.google.com/apppasswords
- Autenticação: Obrigatória

**Outlook/Hotmail:**

- Host: `smtp-mail.outlook.com`
- Porta: `587`
- Tipo de conexão: STARTTLS
- Nome de usuário: Seu endereço de e-mail do Outlook
- Senha: Sua senha da conta
- Autenticação: Obrigatória

**Yahoo Mail:**

- Host: `smtp.mail.yahoo.com`
- Porta: `587`
- Tipo de conexão: STARTTLS
- Nome de usuário: Seu endereço de e-mail do Yahoo
- Senha: Use uma Senha de aplicativo
- Autenticação: Obrigatória

### Práticas recomendadas de segurança {/* #security-best-practices */}

- Considere usar uma conta de e-mail dedicada para Notificações
 - Teste sua configuração usando o botão "Enviar e-mail de teste"
 - As Configurações são criptografadas e armazenadas de forma segura no banco de dados
 - **Use conexões criptografadas** - STARTTLS e SSL/TLS direto são recomendados para uso em produção
 - Conexões SMTP simples (porta 25) estão disponíveis para redes locais confiáveis, mas não são recomendadas para uso em produção em redes não confiáveis
