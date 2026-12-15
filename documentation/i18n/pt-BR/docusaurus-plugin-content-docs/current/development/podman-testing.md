# Testes do Podman {/* #podman-testing */}

Copie e execute os scripts localizados em `scripts/podman_testing` no Servidor de teste do Podman.

## Configuração Inicial e Gerenciamento {/* #initial-setup-and-management */}

1. `copy.docker.duplistatus.local`: Copia a imagem do Docker do daemon local do Docker para o Podman (para testes locais).
2. `copy.docker.duplistatus.remote`: Copia a imagem do Docker de um servidor de desenvolvimento remoto para o Podman (requer acesso SSH).
   - Crie a imagem no servidor de desenvolvimento usando: `docker build . -t wsj-br/duplistatus:devel`
3. `start.duplistatus`: Inicia o contêiner no modo rootless (sem privilégios de root).
4. `pod.testing`: Testa o contêiner dentro de um pod do Podman (com privilégios de root).
5. `stop.duplistatus`: Para o pod e remove o contêiner.
6. `clean.duplistatus`: Para contêineres, remove pods e limpa imagens antigas.

## Configuração de DNS {/* #dns-configuration */}

Os scripts detectam e configuram automaticamente as Configurações de DNS do Sistema host:

- **Detecção Automática**: Usos `resolvectl status` (systemd-resolved) para extrair Servidores DNS e domínios de pesquisa
- **Suporte a Fallback**: Recorre à análise de `/etc/resolv.conf` em sistemas sem systemd
- **Filtragem Inteligente**: Filtra automaticamente endereços de localhost e servidores de nomes IPv6
- **Funciona com**:
  - Tailscale MagicDNS (100.100.100.100)
  - Servidores DNS corporativos
  - Configurações de rede padrão
  - Configurações de DNS Personalizado

Nenhuma configuração manual de DNS é necessária - os scripts lidam com isso automaticamente!

## Monitoramento e Verificações de Integridade {/* #monitoring-and-health-checks */}

- `check.duplistatus`: Verifica os logs, a conectividade e a integridade da aplicação.

## Comandos de Depuração {/* #debugging-commands */}

- `logs.duplistatus`: Mostra os logs do pod.
- `exec.shell.duplistatus`: Abre um shell no contêiner.
- `restart.duplistatus`: Para o pod, remove o contêiner, copia a imagem, cria o contêiner e inicia o pod.

## Fluxo de Trabalho de Uso {/* #usage-workflow */}

### Servidor de Desenvolvimento {/* #development-server */}

Crie a imagem do Docker no servidor de desenvolvimento:

```bash
docker build . -t wsj-br/duplistatus:devel
```

### Servidor Podman {/* #podman-server */}

1. Transfira a imagem do Docker:
   - Use `./copy.docker.duplistatus.local` se o Docker e o Podman estiverem na mesma máquina
   - Use `./copy.docker.duplistatus.remote` se estiver copiando de um servidor de desenvolvimento remoto (requer arquivo `.env` com `REMOTE_USER` e `REMOTE_HOST`)
2. Inicie o contêiner com `./start.duplistatus` (autônomo, rootless)
   - Ou use `./pod.testing` para testar no modo pod (com root)
3. Monitore com `./check.duplistatus` e `./logs.duplistatus`
4. Pare com `./stop.duplistatus` quando terminar
5. Use `./restart.duplistatus` para um ciclo de reinicialização completo (parar, copiar imagem, iniciar)
   - **Nota**: Este script atualmente faz referência a `copy.docker.duplistatus`, que deve ser substituído pela variante `.local` ou `.remote`
6. Use `./clean.duplistatus` para remover contêineres, pods e imagens antigas

# Testando a Aplicação {/* #testing-the-application */}

Se você estiver executando o servidor Podman na mesma máquina, use `http://localhost:9666`.

Se você estiver em outro servidor, obtenha a URL com:

```bash
echo "http://$(hostname -I | awk '{print $1}'):9666"
```

## Notas importantes {/* #important-notes */}

### Rede de pods do Podman {/* #podman-pod-networking */}

Quando executado em pods do Podman, o aplicativo requer:
- Configuração de DNS explícita (tratada automaticamente pelo script `pod.testing`)
- Vinculação de porta a todos os interfaces (`0.0.0.0:9666`)

Os scripts lidam com esses requisitos automaticamente - nenhuma configuração manual é necessária.

### Modo Rootless vs Root {/* #rootless-vs-root-mode */}

- **Modo autônomo** (`start.duplistatus`): Executa sem root com `--userns=keep-id`
- **Modo pod** (`pod.testing`): Executa como root dentro do pod para fins de teste

Ambos os modos funcionam corretamente com a detecção automática de DNS.

## Configuração de ambiente {/* #environment-configuration */}

Tanto `copy.docker.duplistatus.local` quanto `copy.docker.duplistatus.remote` requerem um arquivo `.env` no diretório `scripts/podman_testing`:

**Para cópia local** (`copy.docker.duplistatus.local`):

```
IMAGE=wsj-br/duplistatus:devel
```

**Para cópia remota** (`copy.docker.duplistatus.remote`):

```
IMAGE=wsj-br/duplistatus:devel
REMOTE_USER=your_username
REMOTE_HOST=your_hostname
```

O script `start.duplistatus` requer um arquivo `.env` com pelo menos a variável `IMAGE`:

```
IMAGE=wsj-br/duplistatus:devel
```

**Nota**: A Mensagem de erro do script menciona `REMOTE_USER` e `REMOTE_HOST`, mas eles não são realmente usados por `start.duplistatus`—apenas `IMAGE` é necessário.
