# Chaves de API {/* #api-keys */}

Administradores podem criar chaves de API com escopo para as APIs HTTP externas que o duplicati e a Homepage usam. As Chaves de API são opcionais por Padrão, portanto, as Tarefas do duplicati existentes continuam funcionando.

![Chaves de API](../../assets/screen-settings-api-keys.png)

## Escopos {/* #scopes */}

| Escopo | Endpoints |
|-------|-----------|
| Upload | `POST /api/upload` |
| Leitura | `GET /api/summary`, `GET /api/lastbackup/:id`, `GET /api/lastbackups/:id` |

Uma chave de upload não pode chamar as APIs de Leitura, e uma chave de Leitura não pode fazer upload de relatórios.

Uma nova chave de leitura ou de upload pode abranger **Todos os servidores** ou um grupo de servidores. Essa escolha é fixada quando a chave é criada. Chaves existentes permanecem em **Todos os servidores**. Uma chave de leitura com escopo de grupo vê apenas os servidores desse grupo: os totais do resumo contam esses servidores, e um servidor fora do grupo parece o mesmo que um servidor ausente. Uma chave de upload com escopo de grupo pode reportar apenas os servidores desse grupo. O primeiro relatório de um novo servidor o cria no grupo da chave. Excluir o grupo desativa suas chaves. Elas não são expandidas para todos os servidores.

## Criando uma chave {/* #creating-a-key */}

1. Abra **Configurações → Chaves de API**.
2. Clique em **Criar chave de API** na parte inferior do cartão de Chaves de API.
3. Insira um nome, escolha um escopo e, opcionalmente, defina um prazo de expiração (`YYYY-MM-DD`). Escolha **Acesso ao servidor**. O padrão é **Todos os servidores**, e isso não pode ser alterado posteriormente. A escolha fica oculta até que um grupo contenha um servidor.
4. Gere a chave e copie o segredo imediatamente. Ele é exibido apenas uma vez na caixa de diálogo.
5. A lista a seguir mostra uma impressão digital como `Qk7v…3xTa` (primeiros e últimos quatro caracteres), a data de expiração e o status. A mesma impressão digital aparece no log de auditoria.

### Desabilitar ou excluir {/* #disable-or-delete */}

Use a caixa de seleção na coluna **Ações** para desabilitar uma chave sem excluí-la. Chaves desabilitadas não podem autenticar. Marque a caixa de seleção novamente para reativar a chave. Chaves expiradas não podem ser habilitadas; em vez disso, crie uma nova chave. Excluir remove a chave permanentemente.

### Expiração {/* #expiry */}

Uma data de expiração opcional é o último dia do calendário em que a chave permanece válida. Ela expira às **23:59:59 desse dia no fuso horário local do navegador**, e não à meia-noite do início do dia.

Escolher `2026-12-01` cria `2026-12-01T23:59:59` localmente e, em seguida, armazena esse instante em UTC. Para um navegador em UTC+1, isso é `2026-12-01T22:59:59.000Z`. A chave permanece válida até 1º de dezembro e é tratada como expirada a partir das 23:59:59 local em diante (`expires_at <= now`). A tabela de Chaves de API mostra a Data de expiração (ou **Nunca** se Nenhum foi definido). Após esse instante, o selo de Status muda para **Expirado** (cinza); chaves expiradas não podem autenticar, mesmo que tenham sido deixadas Habilitado.

## Usando uma chave {/* #using-a-key */}

O duplicati não pode definir cabeçalhos personalizados. Coloque a chave na URL do relatório:

```bash
--send-http-json-urls=https://your-host/api/upload?api_key=YOUR_KEY
```

Os widgets do Homepage podem usar o mesmo parâmetro de consulta:

```yaml
url: http://your-host/api/summary?api_key=YOUR_READ_KEY
```

Clientes que podem enviar cabeçalhos podem usar `X-Api-Key` ou `Authorization: Bearer` em vez disso. Chaves em strings de consulta aparecem nos logs de acesso de proxy reverso.

## Exigir chaves {/* #require-keys */}

A opção **Exigir chaves de API para APIs externas** está Desativado por Padrão. Enquanto estiver Desativado, solicitações sem uma chave são permitidas e podem realizar Leitura de todo Servidor. Se um cliente ainda enviar uma chave, uma chave com Escopo correspondente válido será aceita e registrada. Uma chave válida de Leitura ou Upload que esteja limitada a um grupo permanece limitada a esse grupo, mesmo enquanto as chaves forem opcionais. Uma chave inválida, Desabilitado, Expirado ou com Escopo incorreto é ignorada e a solicitação ainda é permitida. Quando você Ativar a opção, as quatro APIs de dados externas retornarão `401` sem uma chave válida (e rejeitarão chaves incorretas). Ative se as leituras anônimas não puderem ver todo Servidor. Ative pelo menos uma chave de Upload e uma chave de Leitura primeiro, ou os uploads do duplicati e os widgets do Homepage pararão. As alterações Salvar automaticamente.

## Proteção de API externa {/* #external-api-protection */}

A mesma Página pode exigir Chaves de API para as APIs públicas de Upload e Leitura, e configura um tamanho máximo de corpo (Padrão 5 MB) e limites de taxa por Endereço IP para `/api/upload`. Os limites de tamanho e taxa se aplicam mesmo Quando as chaves são opcionais e são a principal defesa contra sobrecarga. As chaves de alternância e os campos de limite são salvos automaticamente; não há um botão Salvar separado.

Veja também [Lista de permissão de IP](ip-allowlist-settings.md). Lista de permissão de IP e Chaves de API são recursos independentes; você pode usar um ou ambos juntos. Ativar ambos aumenta a segurança ao restringir o acesso com base no Endereço IP e exigir uma Chave de API.
