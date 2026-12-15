# Recuperação de conta de Admin {/* #admin-account-recovery */}

Recupere o acesso de administrador ao **duplistatus** quando você tiver perdido sua senha ou sido bloqueado de sua conta. Este guia aborda o uso do script de recuperação de admin em ambientes Docker.

Se o navegador exibir **Access denied** (HTTP 403) antes do formulário de login, a [Lista de permissão de IP de admin](settings/ip-allowlist-settings.md) está bloqueando a solicitação. Use [Bloqueado pela Lista de permissão de IP](troubleshooting.md#locked-out-by-ip-allowlist) em vez deste script.

## Usando o script no Docker {/* #using-the-script-in-docker */}

O Dockerfile inclui o diretório `scripts` e um wrapper de shell conveniente.

```bash
# Execute inside the running container using the wrapper
docker exec -it duplistatus /app/admin-recovery <username> <new-password>
```

**Exemplo:**

```bash
docker exec -it duplistatus /app/admin-recovery admin NewPassword123
```

## Solução de problemas {/* #troubleshooting */}

Se você encontrar problemas com o script de recuperação:

1. **Verificar se o container está em execução**: Verificar se o container está em execução com `docker ps`
2. **Verificar disponibilidade do script**: Verificar se o script existe no container com `docker exec -it duplistatus ls -la /app/admin-recovery`
3. **Revisar logs do container**: Verificar Erros com `docker logs duplistatus`
4. **Verificar Nome de usuário**: Garantir que o Nome de usuário existe no banco de dados
5. **Verificar formato da Senha**: Garantir que a Nova senha atende a Todos os requisitos

Se os problemas persistirem, consulte o guia de [Solução de problemas](troubleshooting.md) para obter mais Ajuda.
