# Tägliche Zusammenfassung {/* #daily-summary */}

Tägliche Zusammenfassung ist ein optionaler Benachrichtigungsmodus, der **eine** lokalisierte Momentaufnahme jedes bekannten Sicherungsauftrags zu einer exakten lokalen Zeit sendet. Während dieser Modus aktiviert ist, werden Sicherungs- und überfällig-E-Mails an den Standard-E-Mail-Empfänger (Einstellungen → E-Mail → Empfänger-E-Mail) pausiert. Zusätzliche E-Mail-Ziele, die unter [Backup-Benachrichtigungen](backup-notifications-settings.md) konfiguriert sind, erhalten weiterhin entsprechende Ereignisse. NTFY-Benachrichtigungen pro Auftrag werden weiterhin gesendet. Diese Einstellungen bleiben gespeichert und werden wieder aktiv, sobald Tägliche Zusammenfassung ausgeschaltet wird.

Die Momentaufnahme ist der **Aktuell**-Status zum Sendezeitpunkt (das letzte Ergebnis für jeden Auftrag). Es handelt sich nicht um eine Historie der Ausführungen des vorherigen Tages.

![Einstellungen für Tägliche Zusammenfassung](../../assets/screen-settings-daily-summary.png)

## Anforderungen {/* #requirements */}

- SMTP muss konfiguriert sein. Die E-Mail wird einmalig an den **SMTP-Empfänger überschreiben** gesendet, falls einer gespeichert ist, ansonsten an den SMTP-Empfänger aus [E-Mail-Einstellungen](/user-guide/settings/email-settings). Die Überschreibung kann eine durch Kommas getrennte Liste sein. Jede Adresse erhält dieselbe vollständige Zusammenfassung, und die Liste ersetzt den Standardempfänger.
- Prüfen Sie Ihre SMTP-Konfiguration und stellen Sie sicher, dass sie funktioniert, bevor Sie sich auf Tägliche Zusammenfassung verlassen.
- Die geplante Zustellung erfordert den Cron-Dienst. Der Dispatcher wird einmal täglich zur gespeicherten UTC-Sendezeit ausgelöst.

## Was ist enthalten {/* #what-is-included */}

Bekannte Aufträge sind die **letzte beobachtete Sicherung** für jeden Server und Backup-Name — dieselbe Menge wie im Dashboard und unter Einstellungen → Backup-Überwachung.

Status-Kategorien (Erfolgreich, Warnung, Fehler, Fatal, Unbekannt) schließen sich gegenseitig aus und summieren sich zur Anzahl der Aufträge. **überfällig** wird separat gezählt: Ein überfälliger erfolgreicher Auftrag ist weiterhin Erfolgreich und zusätzlich überfällig.

## Zeitplan {/* #schedule */}

Wählen Sie eine exakte `HH:mm` Zeit in Ihrer **Browser-Zeitzone**. duplistatus speichert den Zeitplan als UTC und zeigt beide Werte auf der Seite an (dasselbe Muster wie bei **duplicati-Versionen**). Änderungen auf dieser Seite werden automatisch gespeichert. Die Standard-Sendezeit für neue Installationen ist **01:00 UTC**.

- Das Aktivieren oder Ändern des Zeitplans beginnt beim **nächsten zukünftigen** Auftreten, niemals durch ein sofortiges, unerwartetes Senden.
- Die geplante Uhrzeit sendet immer, wenn der Cron-Auftrag ausgelöst wird. **Zusammenfassung jetzt senden**, ein erneuter Versuch oder ein früheres Senden am selben Tag überspringt dies nicht.

## Öffentliche Dashboard-URL {/* #public-dashboard-url */}

Eine optionale **Öffentliche Dashboard-URL** auf dieser Seite speist den `{duplistatus_link}` Platzhalter in E-Mails zur Täglichen Zusammenfassung. Verwenden Sie eine `http://` oder `https://` URL ohne abschließenden Schrägstrich. Lassen Sie das Feld leer, um den Link wegzulassen.

Wenn `DUPLISTATUS_PUBLIC_URL` in der Umgebung festgelegt ist, überschreibt dies die gespeicherte Einstellung (siehe [Umgebungsvariablen](/installation/environment-variables)).

## SMTP-Empfänger überschreiben {/* #override-smtp-recipient */}

Ein optionaler **SMTP-Empfänger überschreiben** sendet die Tägliche Zusammenfassung an eine andere Adresse als den Empfänger in den E-Mail-Einstellungen. Lassen Sie das Feld leer, um weiterhin diesen Standard zu verwenden. Sie können auch durch Kommas getrennte Adressen eingeben. Jede Adresse erhält dieselbe vollständige Zusammenfassung. Die Liste ersetzt den Standardempfänger; fügen Sie also Ihre eigene Adresse hinzu, wenn Sie diese weiterhin erhalten möchten. Der Wert wird im `daily_summary` Konfigurationsschlüssel (`smtpRecipient`) gespeichert und für geplante Sendungen, **Zusammenfassung jetzt senden** und erneute Versuche verwendet. Die Sende-APIs akzeptieren weiterhin keinen Empfänger in der Anfrage.

## Ersetzungsverhalten {/* #replacement-behaviour */}

Wenn Tägliche Zusammenfassung eingeschaltet ist:

- Hochladen- und überfällig-E-Mails an den Standard-E-Mail-Empfänger werden nicht gesendet
- zusätzliche E-Mail-Ziele in Backup-Benachrichtigungen erhalten weiterhin entsprechende Ereignisse (überfällig zählt für diesen Filter als Warnung)
- NTFY-Benachrichtigungen pro Auftrag werden weiterhin gesendet
- überfällig-Zeitstempel werden nicht fortgeschrieben, wenn nichts gesendet wurde, sodass überfällig-Warnungen sofort wieder aufgenommen werden können, wenn der Modus ausgeschaltet wird
- Vorlagenvorschau, Transporttests und **Zusammenfassung jetzt senden** funktionieren weiterhin

**Zusammenfassung jetzt senden** ist eine zusätzliche Zustellung. Sie verbraucht nicht den nächsten geplanten Termin.

## Gruppenzusammenfassungen {/* #group-summaries */}

Neben der vollständigen Zusammenfassung können **Gruppenzusammenfassungen** eine separate E-Mail für eine Servergruppe senden. Jede Gruppe hat maximal einen Bericht. Sie verwendet dieselbe UTC-Sendezeit wie die vollständige Zusammenfassung und kann aktiviert werden, während die vollständige Zusammenfassung deaktiviert ist. Sie pausiert nicht die auftragsbezogene E-Mail und ersetzt nicht die vollständige Zusammenfassung des Administrators.

Fügen Sie einen Bericht hinzu, indem Sie die Gruppe auswählen, eine oder mehrere E-Mail-Adressen eingeben und speichern. Die Gruppenliste zeigt die Serveranzahl jeder Gruppe an, genau wie der Gruppenfilter im Dashboard. Adressen werden einzeln geprüft und jeder Empfänger erhält eine eigene Kopie. Der Betreff beginnt mit dem Gruppennamen. Der Textkörper verwendet dieselbe E-Mail-Vorlage für tägliche Zusammenfassung, wobei die Anzahl und die Tabellen auf die Aufträge dieser Gruppe beschränkt sind. Eine leere Gruppe oder eine Gruppe ohne Sicherungsaufträge wird übersprungen und der Grund wird im Bericht angezeigt. **Vorschau** zeigt den aktuellen Bereich. **Jetzt senden** bestätigt die Gruppe, die Empfänger und die Serveranzahl vor dem Senden. **Wiederholung fehlgeschlagen** sendet die gespeicherte Nachricht nur an Empfänger erneut, die sie nicht erhalten haben. Das Ändern der Mitgliedschaft oder der Empfänger oder das Deaktivieren bzw. Löschen des Berichts stoppt eine ausstehende Wiederholung, anstatt den alten Bereich zu senden.

Geplante Vorgänge, **Zusammenfassung jetzt senden** und erneute Zustellungsversuche werden im [Überwachungsprotokoll](audit-logs-viewer.md) als `daily_summary_sent` (Systemvorgänge) aufgezeichnet. Das Speichern der Einstellungen ist `daily_summary_updated` (Konfiguration).

## Vorlagen {/* #templates */}

Bearbeiten Sie die E-Mail-Vorlage für tägliche Zusammenfassung (Markdown) unter [Einstellungen → Vorlagen](/user-guide/settings/notification-templates). Der Standard-Betreff enthält `{summary_date}` sowie die Anzahl der Erfolgreich, Warnung, überfällig, Fehler und Fatal, sodass die Zeile im Posteingang die Momentaufnahme zusammenfasst. Überfällig kann sich mit den Status-Anzahlen überschneiden. E-Mail-Textkörper für Erfolgreich, Warnung/Fehler, überfällig und Tägliche Zusammenfassung verwenden alle Markdown. Der Standard-Textkörper für Tägliche Zusammenfassung enthält `{server_group}` in der Überschrift und der Übersichtstabelle. Die Standardvorlage enthält `{duplistatus_link}` am Ende, wenn eine Öffentliche Dashboard-URL auf dieser Seite oder über `DUPLISTATUS_PUBLIC_URL` konfiguriert ist. Unveränderte gespeicherte Standard-Textkörper werden aktualisiert; angepasste Vorlagen bleiben erhalten.

**Vorschau generieren** auf dieser Seite öffnet dasselbe Vorschau-Dialogfeld wie [Einstellungen → Vorlagen](/user-guide/settings/notification-templates): E-Mail-Betreff sowie E-Mail-HTML und Nur-Text. E-Mail-HTML folgt dem aktuellen hellen oder dunklen Design. Die Nur-Text-Übersicht und die Job-Tabellen behalten ihre Spaltenausrichtung bei, wenn Bezeichnungen Emojis enthalten.
