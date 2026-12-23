# API एंडपॉइंट सूची {/* #api-endpoint-list */}

यह दस्तावेज़ सभी उपलब्ध API एंडपॉइंट्स की एक त्वरित संदर्भ तालिका प्रदान करता है (एंडपॉइंट वर्णानुक्रम में)।

| एंडपॉइंट | विधि | विवरण | समूह |
|---|---|---|---|
| [`/api/audit-log`](administration-apis#list-audit-logs---apiaudit-log) | GET | ऑडिट लॉग की सूची | एडमिन |
| [`/api/audit-log/cleanup`](administration-apis#cleanup-audit-logs---apiaudit-logcleanup) | POST | ऑडिट लॉग साफ़ करें | एडमिन |
| [`/api/audit-log/download`](administration-apis#download-audit-logs---apiaudit-logdownload) | GET | ऑडिट लॉग डाउनलोड करें | एडमिन |
| [`/api/audit-log/filters`](administration-apis#get-audit-log-filter-values---apiaudit-logfilters) | GET | ऑडिट लॉग फ़िल्टर मान प्राप्त करें | एडमिन |
| [`/api/audit-log/retention`](administration-apis#get-audit-log-retention---apiaudit-logretention) | GET | ऑडिट लॉग रिटेंशन प्राप्त करें | एडमिन |
| [`/api/audit-log/retention`](administration-apis#update-audit-log-retention---apiaudit-logretention) | PATCH | ऑडिट लॉग रिटेंशन अपडेट करें | एडमिन |
| [`/api/api-keys`](administration-apis#list-api-keys---apiapi-keys) | GET | API कुंजियों की सूची | एडमिन |
| [`/api/api-keys`](administration-apis#create-api-key---apiapi-keys) | POST | API कुंजी बनाएं | एडमिन |
| [`/api/api-keys/:id`](administration-apis#update-api-key---apiapi-keysid) | PATCH | API कुंजी अपडेट करें | एडमिन |
| [`/api/api-keys/:id`](administration-apis#delete-api-key---apiapi-keysid) | DELETE | API कुंजी हटाएं | एडमिन |
| [`/api/application-logs`](administration-apis#get-application-logs---apiapplication-logs) | GET | एप्लिकेशन लॉग प्राप्त करें | एडमिन |
| [`/api/application-logs/export`](administration-apis#export-application-logs---apiapplication-logsexport) | GET | एप्लिकेशन लॉग एक्सपोर्ट करें | एडमिन |
| [`/api/database/backup`](administration-apis#backup-database---apidatabasebackup) | GET | बैकअप डेटाबेस | एडमिन |
| [`/api/database/restore`](administration-apis#restore-database---apidatabaserestore) | POST | डेटाबेस रिस्टोर करें | एडमिन |
| [`/api/auth/admin-must-change-password`](authentication-security#check-admin-must-change-password---apiauthadmin-must-change-password) | GET | जाँचें एडमिन पासवर्ड बदलना आवश्यक है | प्रमाणीकरण और सुरक्षा |
| [`/api/auth/change-password`](authentication-security#change-password---apiauthchange-password) | POST | पासवर्ड बदलें | प्रमाणीकरण और सुरक्षा |
| [`/api/auth/login`](authentication-security#login---apiauthlogin) | POST | लॉगिन | प्रमाणीकरण और सुरक्षा |
| [`/api/auth/logout`](authentication-security#logout---apiauthlogout) | POST | लॉग आउट | प्रमाणीकरण और सुरक्षा |
| [`/api/auth/me`](authentication-security#get-current-user---apiauthme)                                                                              | GET    | वर्तमान उपयोगकर्ता प्राप्त करें                  | प्रमाणीकरण और सुरक्षा |
| [`/api/user/preferences`](authentication-security#update-user-preferences---apiuserpreferences)                                                     | PATCH  | उपयोगकर्ता प्राथमिकताएं अपडेट करें           | प्रमाणीकरण और सुरक्षा |
| [`/api/auth/password-policy`](authentication-security#get-password-policy---apiauthpassword-policy)                                                 | GET    | पासवर्ड नीति प्राप्त करें               | प्रमाणीकरण और सुरक्षा |
| [`/api/backups/cleanup`](administration-apis#cleanup-backups---apibackupscleanup)                                                                   | POST   | बैकअप क्लीनअप करें                   | प्रशासन            |
| [`/api/backups/collect`](administration-apis#collect-backups---apibackupscollect)                                                                   | POST   | बैकअप एकत्र करें                   | प्रशासन            |
| [`/api/backups/delete-job`](administration-apis#delete-backup-job---apibackupsdelete-job)                                                           | DELETE | बैकअप जॉब हटाएं                 | प्रशासन            |
| [`/api/backups/last-timestamps`](administration-apis#get-last-backup-timestamps---apibackupslast-timestamps)                                        | GET    | अंतिम बैकअप टाइमस्टैम्प प्राप्त करें        | प्रशासन            |
| [`/api/backups/sync-schedule`](administration-apis#sync-backup-schedules---apibackupssync-schedule)                                                 | POST   | बैकअप शेड्यूल सिंक करें             | प्रशासन            |
| [`/api/chart-data/aggregated`](chart-data-apis#get-aggregated-chart-data---apichart-dataaggregated)                                                 | GET    | एग्रीगेटेड चार्ट डेटा प्राप्त करें         | चार्ट डेटा                |
| [`/api/chart-data/server/:serverId`](chart-data-apis#get-server-chart-data---apichart-dataserverserverid)                                           | GET    | सर्वर चार्ट डेटा प्राप्त करें             | चार्ट डेटा                |
| [`/api/chart-data/server/:serverId/backup/:backupName`](chart-data-apis#get-server-backup-chart-data---apichart-dataserverserveridbackupbackupname) | GET    | सर्वर बैकअप चार्ट डेटा प्राप्त करें      | चार्ट डेटा                |
| [`/api/configuration/backup-settings`](configuration-apis#update-backup-settings---apiconfigurationbackup-settings)                                 | POST   | बैकअप सेटिंग्स अपडेट करें            | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/external-api-security`](configuration-apis#external-api-security---apiconfigurationexternal-api-security)                      | GET    | बाहरी API सुरक्षा प्राप्त करें         | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/external-api-security`](configuration-apis#external-api-security---apiconfigurationexternal-api-security)                      | PATCH  | बाहरी API सुरक्षा अपडेट करें      | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/ip-allowlist`](configuration-apis#ip-allowlist---apiconfigurationip-allowlist)                                                 | GET    | IP अनुमति सूची प्राप्त करें                  | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/ip-allowlist`](configuration-apis#ip-allowlist---apiconfigurationip-allowlist)                                                 | PATCH  | IP अनुमति सूची अपडेट करें               | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/daily-summary`](configuration-apis#daily-summary---apiconfigurationdaily-summary)                                               | GET    | दैनिक सारांश स्थिति प्राप्त करें          | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/daily-summary`](configuration-apis#daily-summary---apiconfigurationdaily-summary)                                               | POST   | दैनिक सारांश अपडेट करें              | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/daily-summary/preview`](configuration-apis#preview-daily-summary---apiconfigurationdaily-summarypreview)                        | POST   | दैनिक सारांश पूर्वावलोकन करें             | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/daily-summary/retry`](configuration-apis#retry-daily-summary---apiconfigurationdaily-summaryretry)                              | POST   | दैनिक सारांश पुनः प्रयास करें               | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/daily-summary/send`](configuration-apis#send-daily-summary---apiconfigurationdaily-summarysend)                                 | POST   | दैनिक सारांश अभी भेजें            | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/daily-summary/group-reports`](configuration-apis#group-summaries---apiconfigurationdaily-summarygroup-reports)                  | GET    | समूह सारांश की सूची बनाएं              | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/daily-summary/group-reports`](configuration-apis#group-summaries---apiconfigurationdaily-summarygroup-reports)                  | POST   | समूह सारांश बनाएं              | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/daily-summary/group-reports/:id`](configuration-apis#group-summaries---apiconfigurationdaily-summarygroup-reports)              | PATCH  | समूह सारांश अपडेट करें              | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/daily-summary/group-reports/:id`](configuration-apis#group-summaries---apiconfigurationdaily-summarygroup-reports)              | DELETE | समूह सारांश हटाएं              | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/daily-summary/group-reports/:id/preview`](configuration-apis#group-summaries---apiconfigurationdaily-summarygroup-reports)      | POST   | समूह सारांश का पूर्वावलोकन करें             | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/daily-summary/group-reports/:id/retry`](configuration-apis#group-summaries---apiconfigurationdaily-summarygroup-reports)        | POST   | समूह सारांश पुनः प्रयास करें               | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/daily-summary/group-reports/:id/send`](configuration-apis#group-summaries---apiconfigurationdaily-summarygroup-reports)         | POST   | समूह सारांश भेजें                | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/email`](configuration-apis#delete-email-configuration---apiconfigurationemail)                                                 | DELETE | ईमेल कॉन्फ़िगरेशन हटाएं        | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/email`](configuration-apis#get-email-configuration---apiconfigurationemail)                                                    | GET    | ईमेल कॉन्फ़िगरेशन प्राप्त करें           | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/email`](configuration-apis#update-email-configuration---apiconfigurationemail)                                                 | POST   | ईमेल कॉन्फ़िगरेशन अपडेट करें        | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/email/password`](configuration-apis#get-email-password-csrf-token---apiconfigurationemailpassword)                             | GET    | ईमेल पासवर्ड CSRF टोकन प्राप्त करें     | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/email/password`](configuration-apis#update-email-password---apiconfigurationemailpassword)                                     | PATCH  | ईमेल पासवर्ड अपडेट करें             | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/notifications`](configuration-apis#get-notification-configuration---apiconfigurationnotifications)                             | GET    | अधिसूचना कॉन्फ़िगरेशन प्राप्त करें    | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/notifications`](configuration-apis#update-notification-configuration---apiconfigurationnotifications)                          | POST   | अधिसूचना कॉन्फ़िगरेशन अपडेट करें | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/ntfy`](configuration-apis#get-ntfy-configuration---apiconfigurationntfy)                                                       | GET    | NTFY कॉन्फ़िगरेशन प्राप्त करें            | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/overdue-tolerance`](configuration-apis#get-overdue-tolerance---apiconfigurationoverdue-tolerance)                              | GET    | अतिदेय टॉलरेंस प्राप्त करें             | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/overdue-tolerance`](configuration-apis#update-overdue-tolerance---apiconfigurationoverdue-tolerance)                           | POST   | अतिदेय टॉलरेंस अपडेट करें          | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/templates`](configuration-apis#update-notification-templates---apiconfigurationtemplates)                                      | POST   | अधिसूचना टेम्पलेट्स अपडेट करें     | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/configuration/unified`](configuration-apis#get-unified-configuration---apiconfigurationunified)                                              | GET    | एकीकृत कॉन्फ़िगरेशन प्राप्त करें         | कॉन्फ़िगरेशन प्रबंधन  |
| [`/api/cron-config`](cron-service-apis#get-cron-configuration---apicron-config)                                                                     | GET    | क्रॉन कॉन्फ़िगरेशन प्राप्त करें            | क्रॉन सेवाएं             |
| [`/api/cron-config`](cron-service-apis#update-cron-configuration---apicron-config)                                                                  | POST   | क्रॉन कॉन्फ़िगरेशन अपडेट करें         | क्रॉन सेवाएं             |
| [`/api/cron/*`](cron-service-apis#cron-service-proxy---apicron)                                                                                     | GET    | क्रॉन सर्विस प्रॉक्सी                | क्रॉन सेवाएं             |
| [`/api/cron/*`](cron-service-apis#cron-service-proxy---apicron)                                                                                     | POST   | क्रॉन सर्विस प्रॉक्सी                | क्रॉन सेवाएं             |
| [`/api/csrf`](session-management-apis#get-csrf-token---apicsrf)                                                                                     | GET    | CSRF टोकन प्राप्त करें                    | सत्र प्रबंधन        |
| [`/api/dashboard`](core-operations#get-dashboard-data-consolidated---apidashboard)                                                                  | GET    | डैशबोर्ड डेटा प्राप्त करें (समेकित) | मुख्य संचालन           |
| [`/api/detail/:serverId`](core-operations#get-server-data-with-overdue-info---apidetailserverid)                                                    | GET    | अतिदेय (Overdue) जानकारी के साथ सर्वर डेटा प्राप्त करें | मुख्य संचालन           |
| [`/api/health`](monitoring-apis#health-check---apihealth)                                                                                           | GET    | हेल्थ जाँचें                      | मॉनिटरिंग और हेल्थ       |
| [`/api/ping`](monitoring-apis#connectivity-probe---apiping)                                                                                         | GET    | कनेक्टिविटी प्रोब                | मॉनिटरिंग और हेल्थ       |
| [`/api/lastbackup/:serverId`](external-apis#get-latest-backup---apilastbackupserverid)                               | GET    | नवीनतम बैकअप प्राप्त करें                 | बाहरी APIs             |
| [`/api/lastbackups/:serverId`](external-apis#get-latest-backups---apilastbackupsserverid)                                                           | GET    | नवीनतम बैकअप प्राप्त करें                | बाहरी APIs             |
| [`/api/notification-channel-alerts`](notification-apis#notification-channel-alerts---apinotification-channel-alerts)                               | GET    | सूचना चैनल अलर्ट की सूची बनाएं  | सूचना सिस्टम       |
| [`/api/notification-channel-alerts`](notification-apis#notification-channel-alerts---apinotification-channel-alerts)                               | POST   | सूचना चैनल अलर्ट साफ़ करें | सूचना सिस्टम       |
| [`/api/notifications/check-overdue`](notification-apis#check-overdue-backups---apinotificationscheck-overdue)                                       | POST   | अतिदेय (Overdue) बैकअप जाँचें             | सूचना सिस्टम       |
| [`/api/notifications/clear-overdue-timestamps`](notification-apis#clear-overdue-timestamps---apinotificationsclear-overdue-timestamps)              | POST   | अतिदेय (Overdue) टाइमस्टैम्प साफ़ करें          | सूचना सिस्टम       |
| [`/api/notifications/preview`](notification-apis#preview-notification-template---apinotificationspreview)                                           | POST   | सूचना टेम्प्लेट का पूर्वावलोकन करें     | सूचना सिस्टम       |
| [`/api/notifications/test`](notification-apis#test-notification---apinotificationstest)                                                             | POST   | टेस्ट सूचना                 | सूचना सिस्टम       |
| [`/api/servers`](core-operations#get-all-servers---apiservers)                                                                                      | GET    | सभी सर्वर प्राप्त करें                   | मुख्य संचालन           |
| [`/api/servers/:id`](core-operations#delete-server---apiserversid)                                                                                  | DELETE | सर्वर हटाएं                     | मुख्य संचालन           |
| [`/api/servers/:id`](core-operations#get-server-details---apiserversid)                                                                             | GET    | सर्वर विवरण प्राप्त करें                | मुख्य संचालन           |
| [`/api/servers/:id`](core-operations#update-server---apiserversid)                                                                                  | PATCH  | सर्वर अपडेट करें                     | मुख्य संचालन           |
| [`/api/servers/duplicates`](core-operations#get-duplicate-servers---apiserversduplicates)                                                           | GET    | डुप्लिकेट सर्वर प्राप्त करें             | मुख्य संचालन           |
| [`/api/servers/merge`](core-operations#merge-servers---apiserversmerge)                                                                             | POST   | सर्वर मर्ज करें                     | मुख्य संचालन           |
| [`/api/servers/:serverId/password`](administration-apis#get-server-password---apiserversserveridpassword)                                           | GET    | सर्वर पासवर्ड प्राप्त करें               | प्रशासन            |
| [`/api/servers/:serverId/password`](administration-apis#update-server-password---apiserversserveridpassword)                                        | PATCH  | सर्वर पासवर्ड अपडेट करें            | प्रशासन            |
| [`/api/servers/:serverId/server-url`](administration-apis#get-server-url---apiserversserveridserver-url)                                            | GET    | सर्वर URL प्राप्त करें                    | प्रशासन            |
| [`/api/servers/:serverId/server-url`](administration-apis#update-server-url---apiserversserveridserver-url)                                         | PATCH  | सर्वर URL अपडेट करें                 | प्रशासन            |
| [`/api/servers/:serverId/group`](administration-apis#server-groups---apiserver-groups)                                                               | PATCH  | सर्वर को समूह में ले जाएं            | प्रशासन            |
| [`/api/servers/setup`](administration-apis#set-up-server---apiserverssetup)                                                                          | POST   | सर्वर सेट अप करें                     | प्रशासन            |
| [`/api/servers/test-connection`](administration-apis#test-server-connection---apiserverstest-connection)                                            | POST   | सर्वर कनेक्शन का परीक्षण करें            | प्रशासन            |
| [`/api/session`](session-management-apis#create-session---apisession)                                                                               | POST   | सत्र बनाएं                    | सत्र प्रबंधन        |
| [`/api/session`](session-management-apis#delete-session---apisession)                                                                               | DELETE | सत्र हटाएं                    | सत्र प्रबंधन        |
| [`/api/session`](session-management-apis#validate-session---apisession)                                                                             | GET    | सत्र मान्य करें                  | सत्र प्रबंधन        |
| [`/api/summary`](external-apis#get-overall-summary---apisummary)                                                                                    | GET    | कुल सारांश प्राप्त करें               | बाहरी APIs             |
| [`/api/upload`](external-apis#upload-backup-data---apiupload)                                                                                       | POST   | बैकअप डेटा अपलोड करें                | बाहरी APIs             |
| [`/api/server-groups`](administration-apis#server-groups---apiserver-groups)                                                                        | GET    | सर्वर समूह सूचीबद्ध करें                | प्रशासन            |
| [`/api/server-groups`](administration-apis#server-groups---apiserver-groups)                                                                        | POST   | सर्वर समूह बनाएं               | प्रशासन            |
| [`/api/server-groups/:id`](administration-apis#server-groups---apiserver-groups)                                                                     | GET    | सर्वर समूह प्राप्त करें                  | प्रशासन            |
| [`/api/server-groups/:id`](administration-apis#server-groups---apiserver-groups)                                                                     | PATCH  | सर्वर समूह का नाम बदलें               | प्रशासन            |
| [`/api/server-groups/:id`](administration-apis#server-groups---apiserver-groups)                                                                     | DELETE | सर्वर समूह हटाएं               | प्रशासन            |
| [`/api/server-groups/impact`](administration-apis#server-groups---apiserver-groups)                                                                  | POST   | सर्वर समूह परिवर्तन का पूर्वावलोकन करें       | प्रशासन            |
| [`/api/server-groups/roster`](administration-apis#server-groups---apiserver-groups)                                                                  | GET    | सभी समूह और सर्वर सूचीबद्ध करें       | प्रशासन            |
| [`/api/server-groups/moves/preview`](administration-apis#server-groups---apiserver-groups)                                                           | POST   | सर्वर समूह मूव का पूर्वावलोकन         | प्रशासन            |
| [`/api/server-groups/moves`](administration-apis#server-groups---apiserver-groups)                                                                   | POST   | सर्वर को समूहों के बीच ले जाना | प्रशासन            |
| [`/api/server-groups/:id/recipients`](administration-apis#server-groups---apiserver-groups)                                                          | GET    | समूह बैकअप प्राप्तकर्ता प्राप्त करें       | प्रशासन            |
| [`/api/server-groups/:id/recipients`](administration-apis#server-groups---apiserver-groups)                                                          | PUT    | समूह बैकअप प्राप्तकर्ता बदलें   | प्रशासन            |
| [`/api/users`](administration-apis#list-users---apiusers)                                                                                           | GET    | उपयोगकर्ता सूचीबद्ध करें                        | प्रशासन            |
| [`/api/users`](administration-apis#create-user---apiusers)                                                                                          | POST   | उपयोगकर्ता बनाएं                       | प्रशासन            |
| [`/api/users/:id`](administration-apis#update-user---apiusersid)                                                                                    | PATCH  | उपयोगकर्ता अपडेट करें                       | प्रशासन            |
| [`/api/users/:id`](administration-apis#delete-user---apiusersid)                                                                                    | हटाएं | उपयोगकर्ता हटाएं                       | प्रशासन            |
