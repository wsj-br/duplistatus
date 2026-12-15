# Usuários {/* #users */}

Gerencie contas de usuário, permissões e controle de acesso para o **duplistatus**. Esta seção permite que administradores criem, modifiquem e excluam contas de usuário.

![Gerenciamento de usuários](../../assets/screen-settings-users.png)

>[!TIP] 
>A conta `admin` padrão pode ser excluída. Para fazer isso, primeiro crie um novo usuário administrador, entre com essa conta 
> e, em seguida, exclua a conta `admin`.
>
> A senha padrão para a conta `admin` é `Duplistatus09`. Você deverá alterá-la no primeiro login.

## Acessando o Gerenciamento de usuários {/* #accessing-user-management */}

Você pode acessar a seção Gerenciamento de usuários de duas maneiras:

1. **Pelo Menu do usuário**: Clique no <IconButton icon="lucide:user" label="nome de usuário" /> na [Barra de ferramentas do aplicativo](../overview.md#application-toolbar) e selecione "Admin Users".

2. **Pelas Configurações**: Clique em <IconButton icon="lucide:settings"/> e em **Usuários** na barra lateral de configurações

## Criando um novo usuário {/* #creating-a-new-user */}

1. Clique no botão <IconButton icon="lucide:plus" label="Adicionar"/>
2. Insira os detalhes do usuário:
   - **Nome de usuário**: Deve ter de 3 a 50 caracteres, ser exclusivo e não diferenciar maiúsculas de minúsculas
   - **Admin**: Marque para conceder privilégios de administrador
   - **Exigir alteração de senha**: Marque para forçar a alteração da senha no primeiro login
   - **Senha**: 
     - Opção 1: Marque "Gerar senha automaticamente" para criar uma senha temporária segura
     - Opção 2: Desmarque e insira uma senha personalizada
3. Clique em <IconButton icon="lucide:user-plus" label="Criar usuário" />.

## Editando um usuário {/* #editing-a-user */}

1. Clique no ícone de edição <IconButton icon="lucide:edit" /> ao lado do usuário
2. Modifique qualquer um dos seguintes itens:
   - **Nome de usuário**: Altere o nome de usuário (deve ser exclusivo)
   - **Admin**: Alterne os privilégios de administrador. Ativar isso concede acesso a todos os servidores e limpa uma lista de servidores personalizada. Desativar isso reinicia a configuração para todos os servidores
   - **Exigir alteração de senha**: Alterne o requisito de alteração de senha
3. Clique em <IconButton icon="lucide:check" label="Salvar alterações" />.

## Redefinindo a senha de um usuário {/* #resetting-a-user-password */}

1. Clique no ícone de chave <IconButton icon="lucide:key-round" /> ao lado do usuário
2. Uma senha sugerida já está preenchida e visível. Editá-la oculta a senha; use o ícone de visualização para exibi-la novamente e, em seguida, copie-a
3. **Exigir alteração de senha no próximo login** está marcado por padrão. Desmarque se o usuário desejar manter esta senha
4. Clique em **Redefinir senha**. A senha não será exibida novamente

## Excluindo um usuário {/* #deleting-a-user */}

1. Clique no ícone de exclusão <IconButton icon="lucide:trash-2" /> ao lado do usuário
2. Confirme a exclusão na caixa de diálogo. **A exclusão do usuário é permanente e não pode ser desfeita.**

## Visibilidade do servidor {/* #server-visibility */}

Os administradores sempre veem todos os servidores e não podem ser limitados. Para cada outra conta, o **Acesso ao servidor** é uma das três opções:

- **Todos os servidores** inclui todos os servidores atuais e futuros.
- **Servidores selecionados** expande uma lista de verificação. A caixa de seleção do cabeçalho seleciona ou limpa as linhas visíveis. Salvar mostra cada servidor selecionado como alias (nome), com um ícone de edição para alterar a lista. Um novo servidor permanece oculto até ser marcado. Não marcar nenhum significa que o usuário não vê nenhum servidor.
- **Um grupo** limita a conta aos servidores atualmente naquele [grupo](server-settings.md#server-groups). A linha mostra o nome do grupo, quantos servidores existem nele agora e o alias e nome de cada servidor. A opção fica oculta até que um grupo contenha um servidor. Servidores adicionados ao grupo posteriormente tornam-se visíveis na próxima solicitação, e os servidores removidos desaparecem. Atribuir o grupo não envia e-mail. Se o grupo for excluído, a conta mantém uma concessão restrita e não vê nenhum servidor até que você escolha o acesso novamente.

O painel, detalhes do servidor, histórico de backup, gráficos e listas de configurações incluem apenas esses servidores. Um link direto ou solicitação de API para outro servidor é tratado como não encontrado. Chaves de API externas não são limitadas por esta concessão.

## Bloqueio de conta {/* #account-lockout */}

As contas são bloqueadas automaticamente após várias tentativas de login com Falha:
- **Limite de bloqueio**: 5 tentativas com falha
- **Duração do bloqueio**: 15 minutos
- Contas Bloqueado não podem Entrar até que o período de bloqueio Expira

## Recuperando acesso de Admin {/* #recovering-admin-access */}

Se você perdeu sua Senha de admin ou foi bloqueado da sua conta, você pode recuperar o acesso usando o script de recuperação de admin. Consulte o guia [Admin Account Recovery](../admin-recovery.md) para obter instruções detalhadas sobre como recuperar o acesso de administrador em ambientes Docker.

Se o navegador exibir **Access denied** (HTTP 403) antes do formulário de login, recupere com [Locked Out by IP Allowlist](../troubleshooting.md#locked-out-by-ip-allowlist) em vez disso.
