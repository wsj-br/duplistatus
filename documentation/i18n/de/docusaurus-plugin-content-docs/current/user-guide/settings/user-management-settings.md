# Benutzer {/* #users */}

Verwalten Sie Benutzerkonten, Berechtigungen und die Zugriffskontrolle für **duplistatus**. In diesem Bereich können Administratoren Benutzerkonten erstellen, ändern und löschen.

![Benutzerverwaltung](../../assets/screen-settings-users.png)

>[!TIP] 
>Das `admin` Standardkonto kann gelöscht werden. Erstellen Sie dazu zuerst einen neuen Administrator, melden Sie sich mit diesem Konto an 
> und löschen Sie dann das `admin` Konto.
>
> Das Standardpasswort für das `admin` Konto lautet `Duplistatus09`. Sie werden bei der ersten Anmeldung aufgefordert, es zu ändern.

## Zugriff auf die Benutzerverwaltung {/* #accessing-user-management */}

Sie können auf zwei Arten auf den Bereich Benutzerverwaltung zugreifen:

1. **Über das Benutzermenü**: Klicken Sie auf <IconButton icon="lucide:user" label="Benutzername" /> in der [Anwendungs-Symbolleiste](../overview.md#application-toolbar) und wählen Sie "Admin Users".

2. **Über Einstellungen**: Klicken Sie auf <IconButton icon="lucide:settings"/> und **Benutzer** in der Einstellungs-Seitenleiste

## Einen neuen Benutzer erstellen {/* #creating-a-new-user */}

1. Klicken Sie auf die Schaltfläche <IconButton icon="lucide:plus" label="Hinzufügen"/>
2. Geben Sie die Benutzerdetails ein:
   - **Benutzername**: Muss 3-50 Zeichen lang, eindeutig und unabhängig von Groß-/Kleinschreibung sein
   - **Admin**: Aktivieren, um Administratorrechte zu gewähren
   - **Passwortänderung erforderlich**: Aktivieren, um eine Passwortänderung bei der ersten Anmeldung zu erzwingen
   - **Passwort**: 
     - Option 1: "Passwort automatisch generieren" aktivieren, um ein sicheres temporäres Passwort zu erstellen
     - Option 2: Deaktivieren und ein benutzerdefiniertes Passwort eingeben
3. Klicken Sie auf <IconButton icon="lucide:user-plus" label="Benutzer erstellen" />.

## Einen Benutzer bearbeiten {/* #editing-a-user */}

1. Klicken Sie auf das <IconButton icon="lucide:edit" /> Bearbeiten-Symbol neben dem Benutzer
2. Ändern Sie einen der folgenden Punkte:
   - **Benutzername**: Ändern Sie den Benutzernamen (muss eindeutig sein)
   - **Admin**: Administratorrechte umschalten. Wenn dies aktiviert ist, erhält der Benutzer Zugriff auf jeden Server und eine benutzerdefinierte Serverliste wird gelöscht. Wenn es deaktiviert wird, beginnt es wieder bei allen Servern
   - **Passwortänderung erforderlich**: Anforderung zur Passwortänderung umschalten
3. Klicken Sie auf <IconButton icon="lucide:check" label="Änderungen speichern" />.

## Ein Benutzerpasswort zurücksetzen {/* #resetting-a-user-password */}

1. Klicken Sie auf das <IconButton icon="lucide:key-round" /> Schlüssel-Symbol neben dem Benutzer
2. Ein vorgeschlagenes Passwort ist bereits ausgefüllt und sichtbar. Das Bearbeiten verbirgt das Passwort; verwenden Sie das Anzeigen-Symbol, um es erneut anzuzeigen, und kopieren Sie es dann
3. **Passwortänderung bei nächster Anmeldung erforderlich** ist standardmäßig aktiviert. Deaktivieren Sie es, wenn der Benutzer dieses Passwort behalten soll
4. Klicken Sie auf **Passwort zurücksetzen**. Das Passwort wird nicht erneut angezeigt

## Einen Benutzer löschen {/* #deleting-a-user */}

1. Klicken Sie auf das <IconButton icon="lucide:trash-2" /> Löschen-Symbol neben dem Benutzer
2. Bestätigen Sie den Löschvorgang im Dialogfeld. **Das Löschen von Benutzern ist dauerhaft und kann nicht rückgängig gemacht werden.**

## Serversichtbarkeit {/* #server-visibility */}

Administratoren sehen immer jeden Server und können nicht eingeschränkt werden. Für jedes andere Konto ist der **Serverzugriff** eine von drei Möglichkeiten:

- **Alle Server** umfasst jeden aktuellen und zukünftigen Server.
- **Ausgewählte Server** erweitert eine Checkliste. Das Kontrollkästchen in der Kopfzeile wählt die sichtbaren Zeilen aus oder hebt die Auswahl auf. Speichern zeigt jeden ausgewählten Server als Alias (Name) an, mit einem Bearbeiten-Symbol, um die Liste zu ändern. Ein neuer Server bleibt verborgen, bis er ausgewählt wird. Wenn nichts ausgewählt ist, sieht der Benutzer keine Server.
- **Eine Gruppe** beschränkt das Konto auf die Server, die sich derzeit in dieser [Gruppe](server-settings.md#server-groups) befinden. Die Zeile zeigt den Gruppennamen, wie viele Server sich derzeit darin befinden, sowie den Alias und Namen jedes Servers. Die Auswahl ist verborgen, bis eine Gruppe einen Server enthält. Später zur Gruppe hinzugefügte Server werden bei der nächsten Anfrage sichtbar, und entfernte Server verschwinden. Das Zuweisen der Gruppe sendet keine E-Mail. Wenn die Gruppe gelöscht wird, behält das Konto eine eingeschränkte Berechtigung und sieht keine Server, bis Sie den Zugriff erneut auswählen.

Das Dashboard, die Serverdetails, der Backup-Verlauf, Diagramme und Einstellungslisten enthalten dann nur diese Server. Ein direkter Link oder eine API-Anfrage für einen anderen Server wird als nicht gefunden behandelt. Externe API-Schlüssel werden durch diese Berechtigung nicht eingeschränkt.

## Kontosperrung {/* #account-lockout */}

Konten werden nach mehreren fehlgeschlagenen Anmeldeversuchen automatisch gesperrt:
- **Sperrschwelle**: 5 fehlgeschlagene Versuche
- **Sperrdauer**: 15 Minuten
- Gesperrte Konten können sich erst wieder anmelden, wenn die Sperrfrist abgelaufen ist

## Wiederherstellen des Admin-Zugriffs {/* #recovering-admin-access */}

Wenn Sie Ihr Admin-Passwort verloren haben oder Ihr Konto gesperrt wurde, können Sie den Zugriff mithilfe des Admin-Wiederherstellungsskripts wiederherstellen. Weitere Informationen zur Wiederherstellung des Administratorzugriffs in Docker-Umgebungen finden Sie im Leitfaden [Admin Account Recovery](../admin-recovery.md).

Wenn der Browser vor dem Anmeldeformular **Access denied** (HTTP 403) anzeigt, verwenden Sie stattdessen [Locked Out by IP Allowlist](../troubleshooting.md#locked-out-by-ip-allowlist), um den Zugriff wiederherzustellen.
