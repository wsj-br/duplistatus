# API-Schlüssel {/* #api-keys */}

Administratoren können bereichsbezogene API-Schlüssel für die externen HTTP-APIs erstellen, die duplicati und Homepage verwenden. Schlüssel sind standardmäßig optional, damit bestehende duplicati-Aufträge weiterhin funktionieren.

![API-Schlüssel](../../assets/screen-settings-api-keys.png)

## Bereich {/* #scopes */}

| Bereich | Endpunkte |
|-------|-----------|
| Hochladen | `POST /api/upload` |
| Lesen | `GET /api/summary`, `GET /api/lastbackup/:id`, `GET /api/lastbackups/:id` |

Ein Hochladen-Schlüssel kann keine Lese-APIs aufrufen, und ein Lesen-Schlüssel kann keine Berichte hochladen.

Ein neuer Lesen- oder Hochladen-Schlüssel kann **Alle Server** oder eine Servergruppe abdecken. Diese Wahl ist festgelegt, wenn der Schlüssel erstellt wird. Bestehende Schlüssel verbleiben auf **Alle Server**. Ein auf eine Gruppe beschränkter Lesen-Schlüssel sieht nur die Server dieser Gruppe: Zusammenfassende Summen zählen diese Server, und ein Server außerhalb der Gruppe sieht aus wie ein fehlender Server. Ein auf eine Gruppe beschränkter Hochladen-Schlüssel kann nur Berichte für diese Servergruppe erstellen. Der erste Bericht für einen neuen Server erstellt diesen in der Gruppe des Schlüssels. Das Löschen der Gruppe deaktiviert ihre Schlüssel. Sie werden nicht auf alle Server ausgeweitet.

## Erstellen eines Schlüssels {/* #creating-a-key */}

1. Öffnen Sie **Einstellungen → API-Schlüssel**.
2. Klicken Sie unten auf der API-Schlüssel-Karte auf **API-Schlüssel erstellen**.
3. Geben Sie einen Namen ein, wählen Sie einen Bereich und legen Sie optional ein Ablaufdatum fest (`YYYY-MM-DD`). Wählen Sie **Serverzugriff**. Der Standardwert ist **Alle Server**, was später nicht mehr geändert werden kann. Die Auswahl ist ausgeblendet, bis eine Gruppe einen Server enthält.
4. Generieren Sie den Schlüssel und kopieren Sie das Geheimnis sofort. Es wird im Dialog nur einmal angezeigt.
5. Die anschließende Liste zeigt einen Fingerabdruck wie `Qk7v…3xTa` (die ersten und letzten vier Zeichen), das Ablaufdatum und den Status. Derselbe Fingerabdruck erscheint im Überwachungsprotokoll.

### Deaktivieren oder Löschen {/* #disable-or-delete */}

Verwenden Sie das Kontrollkästchen in der Spalte **Aktionen**, um einen Schlüssel zu deaktivieren, ohne ihn zu löschen. Deaktivierte Schlüssel können nicht authentifizieren. Aktivieren Sie das Kontrollkästchen erneut, um den Schlüssel wieder zu aktivieren. Abgelaufene Schlüssel können nicht aktiviert werden; erstellen Sie stattdessen einen neuen Schlüssel. Löschen entfernt den Schlüssel dauerhaft.

### Ablauf {/* #expiry */}

Ein optionales Ablaufdatum ist der letzte Kalendertag, an dem der Schlüssel gültig bleibt. Er läuft um **23:59:59 Uhr an diesem Tag in der lokalen Zeitzone des Browsers** ab, nicht um Mitternacht zu Beginn des Tages.

Die Wahl von `2026-12-01` erstellt `2026-12-01T23:59:59` lokal und speichert diesen Zeitpunkt dann als UTC. Für einen Browser in UTC+1 ist das `2026-12-01T22:59:59.000Z`. Der Schlüssel bleibt bis zum 1. Dezember gültig und wird ab 23:59:59 Uhr Ortszeit als abgelaufen behandelt (`expires_at <= now`). Die Tabelle API-Schlüssel zeigt das Ablaufdatum (oder **Nie**, falls keines festgelegt wurde). Nach diesem Zeitpunkt ändert sich das Status-Badge zu **Abgelaufen** (grau); abgelaufene Schlüssel können nicht authentifizieren, selbst wenn sie aktiviert gelassen wurden.

## Verwenden eines Schlüssels {/* #using-a-key */}

duplicati kann keine benutzerdefinierten Header setzen. Fügen Sie den Schlüssel in die Berichts-URL ein:

```bash
--send-http-json-urls=https://your-host/api/upload?api_key=YOUR_KEY
```

Homepage-Widgets können denselben Abfrageparameter verwenden:

```yaml
url: http://your-host/api/summary?api_key=YOUR_READ_KEY
```

Clients, die Header senden können, können stattdessen `X-Api-Key` oder `Authorization: Bearer` verwenden. Schlüssel in Abfragezeichenfolgen erscheinen in den Zugriffsprotokollen des Reverse-Proxys.

## Schlüssel erforderlich {/* #require-keys */}

Der Schalter **API-Schlüssel für externe APIs erforderlich** ist standardmäßig Aus. Solange er Aus ist, sind Anfragen ohne Schlüssel zulässig und können jeden Server lesen. Wenn ein Client dennoch einen Schlüssel sendet, wird ein gültiger Schlüssel mit passendem Bereich akzeptiert und protokolliert. Ein gültiger Lesen- oder Hochladen-Schlüssel, der auf eine Gruppe beschränkt ist, bleibt auf diese Gruppe beschränkt, auch wenn Schlüssel optional sind. Ein ungültiger, deaktivierter, abgelaufener oder falsch zugeordneter Schlüssel wird ignoriert und die Anfrage ist weiterhin zulässig. Wenn Sie den Schalter auf Ein stellen, geben die vier externen Daten-APIs `401` ohne einen gültigen Schlüssel zurück (und lehnen fehlerhafte Schlüssel ab). Schalten Sie dies ein, wenn anonyme Lesezugriffe nicht jeden Server sehen dürfen. Aktivieren Sie zuerst mindestens einen Hochladen-Schlüssel und einen Lesen-Schlüssel, da sonst duplicati-Uploads und Homepage-Widgets stoppen. Änderungen werden automatisch gespeichert.

## Externer API-Schutz {/* #external-api-protection */}

Auf derselben Seite können API-Schlüssel für die öffentlichen Hochladen- und Lesen-APIs angefordert werden. Zudem lässt sich eine maximale Body-Größe (Standard 5 MB) sowie Ratenbegrenzungen pro IP-Adresse für `/api/upload` konfigurieren. Größen- und Ratenbegrenzungen gelten auch, wenn Schlüssel optional sind, und dienen als primäre Abwehr gegen Flooding. Schalter und Begrenzungsfelder werden automatisch gespeichert; es gibt keine separate Speichern-Schaltfläche.

Siehe auch [IP-Zulassungsliste](ip-allowlist-settings.md). IP-Zulassungsliste und API-Schlüssel sind unabhängige Funktionen; Sie können entweder eine oder beide zusammen verwenden. Die Aktivierung beider Funktionen erhöht die Sicherheit, indem der Zugriff basierend auf der IP-Adresse eingeschränkt und ein API-Schlüssel erforderlich gemacht wird.
