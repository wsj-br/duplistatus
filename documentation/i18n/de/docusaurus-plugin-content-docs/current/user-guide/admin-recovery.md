# Admin-Konto-Wiederherstellung {/* #admin-account-recovery */}

Stellen Sie den Admin-Zugriff auf **duplistatus** wieder her, wenn Sie Ihr Passwort verloren haben oder Ihr Konto gesperrt wurde. Dieser Leitfaden behandelt die Verwendung des Admin-Wiederherstellungsskripts in Docker-Umgebungen.

Wenn der Browser vor dem Anmeldeformular **Access denied** (HTTP 403) anzeigt, blockiert die [IP-Zulassungsliste](settings/ip-allowlist-settings.md) die Anfrage. Verwenden Sie [Locked Out by IP Allowlist](troubleshooting.md#locked-out-by-ip-allowlist) anstelle dieses Skripts.

## Verwendung des Skripts in Docker {/* #using-the-script-in-docker */}

Das Dockerfile enthält das Verzeichnis `scripts` und einen praktischen Shell-Wrapper.

```bash
# Execute inside the running container using the wrapper
docker exec -it duplistatus /app/admin-recovery <username> <new-password>
```

**Beispiel:**

```bash
docker exec -it duplistatus /app/admin-recovery admin NewPassword123
```

## Fehlerbehebung {/* #troubleshooting */}

Wenn bei der Verwendung des Wiederherstellungsskripts Probleme auftreten:

1. **Container-Status prüfen**: Prüfen Sie mit `docker ps`, ob der Container läuft
2. **Skriptverfügbarkeit prüfen**: Prüfen Sie mit `docker exec -it duplistatus ls -la /app/admin-recovery`, ob das Skript im Container vorhanden ist
3. **Container-Protokolle überprüfen**: Prüfen Sie mit `docker logs duplistatus` auf Fehler
4. **Benutzername prüfen**: Stellen Sie sicher, dass der Benutzername in der Datenbank vorhanden ist
5. **Passwort-Format prüfen**: Stellen Sie sicher, dass das neue Passwort alle Anforderungen erfüllt

Falls die Probleme weiterhin bestehen, finden Sie im [Troubleshooting](troubleshooting.md)-Leitfaden weitere Hilfe.
