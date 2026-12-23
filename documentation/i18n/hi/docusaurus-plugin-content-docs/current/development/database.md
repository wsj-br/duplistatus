# डेटाबेस स्कीमा {/* #database-schema */}

यह दस्तावेज़ बैकअप ऑपरेशन डेटा को स्टोर करने के लिए duplistatus द्वारा उपयोग किए जाने वाले SQLite डेटाबेस स्कीमा का वर्णन करता है।

## डेटाबेस स्थान {/* #database-location */}

डेटाबेस एप्लिकेशन डेटा डायरेक्टरी में स्टोर किया जाता है:
- **डिफ़ॉल्ट स्थान**: `/app/data/backups.db`
- **Docker वॉल्यूम**: `duplistatus_data:/app/data`
- **फ़ाइल का नाम**: `backups.db`

डेटा निर्देशिका में `.duplistatus.key` भी होता है, जिसकी आवश्यकता एन्क्रिप्टेड सेटिंग्स को रिस्टोर करने के लिए होती है। [डेटाबेस बैकअप](../user-guide/settings/database-maintenance.md#database-backup) देखें।

## डेटाबेस माइग्रेशन सिस्टम {/* #database-migration-system */}

duplistatus संस्करणों के बीच डेटाबेस स्कीमा परिवर्तनों को संभालने के लिए एक स्वचालित माइग्रेशन सिस्टम का उपयोग करता है।

### माइग्रेशन संस्करण इतिहास {/* #migration-version-history */}

निम्नलिखित ऐतिहासिक माइग्रेशन संस्करण हैं जिन्होंने डेटाबेस को उसकी वर्तमान स्थिति में पहुँचाया है:

- **स्कीमा v1.0** (एप्लिकेशन v0.6.x और उससे पहले): मशीनों और बैकअप तालिकाओं के साथ प्रारंभिक डेटाबेस स्कीमा
- **स्कीमा v2.0** (एप्लिकेशन v0.7.x): छूटे हुए कॉलम और कॉन्फ़िगरेशन तालिका जोड़ी गई
- **स्कीमा v3.0** (एप्लिकेशन v0.7.x): मशीनों तालिका का नाम बदलकर सर्वर किया गया, server_url कॉलम जोड़ा गया
- **स्कीमा v3.1** (एप्लिकेशन v0.8.x): बैकअप डेटा फ़ील्ड को बेहतर बनाया गया, server_password कॉलम जोड़ा गया
- **स्कीमा v4.0** (एप्लिकेशन v0.9.x / v1.0.x): उपयोगकर्ता एक्सेस कंट्रोल (उपयोगकर्ता, सत्र, audit_log तालिकाएं) जोड़ा गया
- **स्कीमा v4.1** (एप्लिकेशन v1.5.x): वैकल्पिक API-key प्रमाणीकरण, IP अनुमति सूचियों, और अपलोड सीमाओं के लिए `api_keys` और डिफ़ॉल्ट कॉन्फ़िगरेशन कुंजियाँ जोड़ी गईं
- **स्कीमा v4.2** (एप्लिकेशन v1.5.x): वैकल्पिक दैनिक सारांश सूचनाओं के लिए `daily_summary_deliveries` लेजर और डिफ़ॉल्ट `daily_summary` कॉन्फ़िगरेशन जोड़ा गया
- **स्कीमा v4.3** (एप्लिकेशन v1.5.x): प्रति-उपयोगकर्ता सर्वर एक्सेस के लिए `users.access_all_servers` और `user_servers` जोड़ा गया
- **Schema v4.4** (Application v1.6.0): `server_groups`, `servers.group_id`, `users.access_group_id`, समूह दैनिक सारांश रिपोर्ट, और प्रति-प्राप्तकर्ता डिलीवरी पंक्तियाँ जोड़ी गईं
- **Schema v4.5** (Application v1.6.0): बैकअप ईमेल प्राप्तकर्ता के लिए `server_groups.notification_recipients_json` और रीड या अपलोड कुंजी पर वैकल्पिक समूह के लिए `api_keys.group_id` जोड़ा गया

संस्करण 1.6.0 **Schema v4.5** का उपयोग करता है।

### माइग्रेशन प्रक्रिया {/* #migration-process */}

1. **स्वचालित बैकअप**: माइग्रेशन से पहले बैकअप बनाता है
2. **स्कीमा अपडेट**: डेटाबेस संरचना को अपडेट करता है
3. **डेटा माइग्रेशन**: मौजूदा डेटा को सुरक्षित रखता है
4. **सत्यापन**: सफल माइग्रेशन की पुष्टि करता है

## तालिकाएं {/* #tables */}

### सर्वर तालिका {/* #servers-table */}

निगरानी किए जा रहे Duplicati सर्वर के बारे में जानकारी स्टोर करता है।

#### फ़ील्ड {/* #fields */}

| फ़ील्ड             | प्रकार             | विवरण                        |
|-------------------|------------------|------------------------------------|
| `id`              | TEXT PRIMARY KEY | अद्वितीय सर्वर पहचानकर्ता           |
| `name`            | TEXT NOT NULL    | Duplicati से सर्वर का नाम         |
| `server_url`      | TEXT             | duplicati सर्वर URL               |
| `alias`           | TEXT             | उपयोगकर्ता द्वारा परिभाषित फ्रेंडली नाम         |
| `note`            | TEXT             | उपयोगकर्ता द्वारा परिभाषित नोट्स/विवरण     |
| `server_password` | TEXT             | प्रमाणीकरण के लिए सर्वर पासवर्ड |
| `group_id`        | TEXT             | वैकल्पिक सर्वर समूह; null का अर्थ है अनग्रुप किया गया। समूह को हटाने से यह मान क्लियर हो जाता है |
| `created_at`      | DATETIME         | सर्वर निर्माण टाइमस्टैम्प          |

### बैकअप तालिका {/* #backups-table */}

duplicati सर्वर से प्राप्त बैकअप ऑपरेशन डेटा को स्टोर करता है।

#### मुख्य फ़ील्ड {/* #key-fields */}

| फ़ील्ड              | प्रकार              | विवरण                                    |
|--------------------|-------------------|------------------------------------------------|
| `id`               | TEXT PRIMARY KEY  | अद्वितीय बैकअप पहचानकर्ता                       |
| `server_id`        | TEXT NOT NULL     | सर्वर तालिका का संदर्भ                     |
| `backup_name`      | TEXT NOT NULL     | बैकअप जॉब का नाम                                |
| `backup_id`        | TEXT NOT NULL     | duplicati से बैकअप ID                       |
| `date`             | DATETIME NOT NULL | बैकअप निष्पादन का समय                          |
| `status`           | TEXT NOT NULL     | बैकअप स्थिति (सफलता, चेतावनी, त्रुटि, Fatal) |
| `duration_seconds` | INTEGER NOT NULL  | सेकंड में अवधि                            |
| `size`             | INTEGER           | स्रोत फ़ाइलों का आकार                           |
| `uploaded_size`    | INTEGER           | अपलोड किए गए डेटा का आकार                          |
| `examined_files`   | INTEGER           | जांची गई फ़ाइलों की संख्या                       |
| `warnings`         | INTEGER           | चेतावनी की संख्या                             |
| `errors`           | INTEGER           | त्रुटियों की संख्या                               |
| `created_at`       | DATETIME          | रिकॉर्ड निर्माण का टाइमस्टैम्प                      |

#### संदेश ऐरे (JSON स्टोरेज) {/* #message-arrays-json-storage */}

| फ़ील्ड               | प्रकार | विवरण                             |
|---------------------|------|-----------------------------------------|
| `messages_array`    | TEXT | लॉग संदेशों का JSON ऐरे              |
| `warnings_array`    | TEXT | चेतावनी संदेशों का JSON ऐरे          |
| `errors_array`      | TEXT | त्रुटि संदेशों का JSON ऐरे            |
| `available_backups` | TEXT | उपलब्ध बैकअप संस्करण का JSON ऐरे |

#### फ़ाइल ऑपरेशन फ़ील्ड {/* #file-operation-fields */}

| फ़ील्ड                 | प्रकार    | विवरण                  |
|-----------------------|---------|------------------------------|
| `examined_files`      | INTEGER | बैकअप के दौरान जाँची गई फ़ाइलें |
| `opened_files`        | INTEGER | बैकअप के लिए खोली गई फ़ाइलें      |
| `added_files`         | INTEGER | बैकअप में जोड़ी गई नई फ़ाइलें    |
| `modified_files`      | INTEGER | बैकअप में संशोधित फ़ाइलें     |
| `deleted_files`       | INTEGER | बैकअप से हटाई गई फ़ाइलें    |
| `deleted_folders`     | INTEGER | बैकअप से हटाए गए फ़ोल्डर  |
| `added_folders`       | INTEGER | बैकअप में जोड़े गए फ़ोल्डर      |
| `modified_folders`    | INTEGER | बैकअप में संशोधित फ़ोल्डर   |
| `not_processed_files` | INTEGER | संसाधित न की गई फ़ाइलें          |
| `too_large_files`     | INTEGER | संसाधित करने के लिए बहुत बड़ी फ़ाइलें   |
| `files_with_error`    | INTEGER | त्रुटियों वाली फ़ाइलें            |
| `added_symlinks`      | INTEGER | जोड़े गए सिम्बॉलिक लिंक         |
| `modified_symlinks`   | INTEGER | संशोधित सिम्बॉलिक लिंक      |
| `deleted_symlinks`    | INTEGER | हटाए गए सिम्बॉलिक लिंक       |

#### फ़ाइल का आकार फ़ील्ड {/* #file-size-fields */}

| फ़ील्ड                    | प्रकार    | विवरण                          |
|--------------------------|---------|--------------------------------------|
| `size_of_examined_files` | INTEGER | बैकअप के दौरान जांची गई फ़ाइलों का आकार |
| `size_of_opened_files`   | INTEGER | बैकअप के लिए खोली गई फ़ाइलों का आकार      |
| `size_of_added_files`    | INTEGER | बैकअप में जोड़ी गई नई फ़ाइलों का आकार    |
| `size_of_modified_files` | INTEGER | बैकअप में संशोधित फ़ाइलों का आकार     |

#### ऑपरेशन स्थिति फ़ील्ड {/* #operation-status-fields */}

| फ़ील्ड                    | प्रकार              | विवरण                    |
|--------------------------|-------------------|--------------------------------|
| `parsed_result`          | TEXT NOT NULL     | पार्स किया गया ऑपरेशन परिणाम        |
| `main_operation`         | TEXT NOT NULL     | मुख्य ऑपरेशन का प्रकार            |
| `interrupted`            | BOOLEAN           | क्या बैकअप बाधित हुआ था |
| `partial_backup`         | BOOLEAN           | क्या बैकअप आंशिक था |
| `dryrun`                 | BOOLEAN           | क्या बैकअप एक ड्राई रन था   |
| `version`                | TEXT              | उपयोग किया गया duplicati संस्करण         |
| `begin_time`             | DATETIME NOT NULL | बैकअप प्रारंभ समय              |
| `end_time`               | DATETIME NOT NULL | बैकअप समाप्ति समय                |
| `warnings_actual_length` | INTEGER           | वास्तविक चेतावनी संख्या          |
| `errors_actual_length`   | INTEGER           | वास्तविक त्रुटियाँ संख्या            |
| `messages_actual_length` | INTEGER           | वास्तविक संदेश संख्या          |

#### बैकएंड सांख्यिकी फ़ील्ड {/* #backend-statistics-fields */}

| फ़ील्ड                            | प्रकार     | विवरण                       |
|----------------------------------|----------|-----------------------------------|
| `bytes_downloaded`               | INTEGER  | डेस्टिनेशन से डाउनलोड किए गए बाइट्स |
| `known_file_size`                | INTEGER  | डेस्टिनेशन पर ज्ञात फ़ाइल का आकार    |
| `last_backup_date`               | DATETIME | डेस्टिनेशन पर अंतिम बैकअप तिथि   |
| `backup_list_count`              | INTEGER  | बैकअप संस्करणों की संख्या         |
| `reported_quota_error`           | BOOLEAN  | कोटा त्रुटि रिपोर्ट की गई              |
| `reported_quota_warning`         | BOOLEAN  | कोटा चेतावनी रिपोर्ट की गई            |
| `backend_main_operation`         | TEXT     | बैकएंड मुख्य ऑपरेशन            |
| `backend_parsed_result`          | TEXT     | बैकएंड पार्स किया गया परिणाम             |
| `backend_interrupted`            | BOOLEAN  | बैकएंड ऑपरेशन बाधित हुआ     |
| `backend_version`                | TEXT     | बैकएंड संस्करण                   |
| `backend_begin_time`             | DATETIME | बैकएंड ऑपरेशन प्रारंभ समय      |
| `backend_duration`               | TEXT     | बैकएंड ऑपरेशन अवधि        |
| `backend_warnings_actual_length` | INTEGER  | बैकएंड चेतावनी की संख्या            |
| `backend_errors_actual_length`   | INTEGER  | बैकएंड त्रुटियों की संख्या              |

### कॉन्फ़िगरेशन तालिका {/* #configurations-table */}

एप्लिकेशन कॉन्फ़िगरेशन सेटिंग्स को स्टोर करता है।

#### फ़ील्ड्स {/* #fields-1 */}

| फ़ील्ड   | प्रकार                      | विवरण                |
|---------|---------------------------|----------------------------|
| `key`   | TEXT PRIMARY KEY NOT NULL | कॉन्फ़िगरेशन की |
| `value` | TEXT                      | कॉन्फ़िगरेशन मान (JSON) |

#### सामान्य कॉन्फ़िगरेशन की {/* #common-configuration-keys */}

- `email_config`: ईमेल सूचना सेटिंग्स
- `ntfy_config`: NTFY सूचना सेटिंग्स
- `overdue_tolerance`: अतिदेय बैकअप टॉलरेंस सेटिंग्स
- `notification_templates`: सूचना संदेश टेम्पलेट्स
- `daily_summary`: दैनिक सारांश मोड, शेड्यूल, टाइमज़ोन, वैकल्पिक सार्वजनिक डैशबोर्ड URL, और वैकल्पिक SMTP प्राप्तकर्ता ओवरराइड (`smtpRecipient`; खाली होने पर ईमेल सेटिंग्स का उपयोग करता है; अल्पविराम से अलग की गई सूची उस प्राप्तकर्ता को बदल देती है और प्रत्येक पते पर समान सारांश प्राप्त होता है)
- `cron_service`: क्रॉन टास्क शेड्यूल, जिसमें `daily-summary-dispatch` शामिल है (`minute hour * * *` `daily_summary.utcTime` से)
- `audit_retention_days`: ऑडिट लॉग रिटेंशन अवधि (डिफ़ॉल्ट: 90 दिन)
- `user.<userId>`: प्रति-उपयोगकर्ता प्रदर्शन और भाषा प्राथमिकताएं (JSON)। बनाया गया जब उपयोगकर्ता पहली बार प्राथमिकताओं को सहेजता या आयात करता है। उपयोगकर्ता खाते के साथ हटा दिया गया।

### डेटाबेस संस्करण तालिका {/* #database-version-table */}

माइग्रेशन उद्देश्यों के लिए डेटाबेस स्कीमा संस्करण को ट्रैक करती है।

#### फ़ील्ड्स {/* #fields-2 */}

| फ़ील्ड        | प्रकार             | विवरण                |
|--------------|------------------|----------------------------|
| `version`    | TEXT PRIMARY KEY | डेटाबेस संस्करण           |
| `applied_at` | DATETIME         | जब माइग्रेशन लागू किया गया था |

### उपयोगकर्ता तालिका {/* #users-table */}

प्रमाणीकरण और एक्सेस नियंत्रण के लिए उपयोगकर्ता खाता जानकारी संग्रहीत करती है।

#### फ़ील्ड्स {/* #fields-3 */}

| फ़ील्ड                   | प्रकार                 | विवरण                         |
|-------------------------|----------------------|-------------------------------------|
| `id`                    | TEXT PRIMARY KEY     | अद्वितीय उपयोगकर्ता पहचानकर्ता              |
| `username`              | TEXT UNIQUE NOT NULL | लॉगिन के लिए उपयोगकर्ता नाम                  |
| `password_hash`         | TEXT NOT NULL        | Bcrypt हैश किया गया पासवर्ड              |
| `is_admin`              | BOOLEAN NOT NULL     | क्या उपयोगकर्ता के पास एडमिन विशेषाधिकार हैं   |
| `access_all_servers`    | INTEGER NOT NULL     | `1` जब उपयोगकर्ता प्रत्येक वर्तमान और भविष्य के सर्वर को देखता है। एडमिनिस्ट्रेटर `1` पर रहते हैं |
| `access_group_id`       | TEXT                 | जब `access_all_servers` `0` होता है, तो वह एकल समूह जिसे यह उपयोगकर्ता देख सकता है। बिना `user_servers` पंक्तियों के नल का अर्थ है कोई सर्वर नहीं। समूह को हटाने से यह मान साफ़ हो जाता है और सभी-सर्वर एक्सेस पुनर्स्थापित नहीं होता है |
| `must_change_password`  | BOOLEAN              | क्या पासवर्ड परिवर्तन आवश्यक है |
| `created_at`            | DATETIME             | खाता निर्माण टाइमस्टैम्प          |
| `updated_at`       | DATETIME         | अंतिम अपडेट टाइमस्टैम्प                                                       |
| `last_login_at`         | DATETIME             | अंतिम सफल लॉगिन टाइमस्टैम्प     |
| `last_login_ip`         | TEXT                 | अंतिम लॉगिन का IP पता            |
| `failed_login_attempts` | INTEGER              | विफल लॉगिन प्रयासों की संख्या      |
| `locked_until`          | DATETIME             | खाता लॉक समाप्ति (यदि लॉक किया गया है) |

### Sessions Table {/* #sessions-table */}

प्रमाणीकरण और सुरक्षा के लिए उपयोगकर्ता सत्र डेटा संग्रहीत करता है।

#### Fields {/* #fields-4 */}

| Field             | Type              | Description                                                      |
|-------------------|-------------------|------------------------------------------------------------------|
| `id`              | TEXT PRIMARY KEY  | सत्र पहचानकर्ता                                               |
| `user_id`         | TEXT              | उपयोगकर्ता तालिका का संदर्भ (अप्रमाणित सत्रों के लिए शून्य हो सकता है) |
| `created_at`      | DATETIME          | सत्र निर्माण टाइमस्टैम्प                                       |
| `last_accessed`   | DATETIME          | अंतिम एक्सेस टाइमस्टैम्प                                            |
| `expires_at`      | DATETIME NOT NULL | सत्र समाप्ति टाइमस्टैम्प                                     |
| `ip_address`      | TEXT              | सत्र मूल का IP पता                                     |
| `user_agent`    | TEXT                              | यूज़र एजेंट स्ट्रिंग                                                 |
| `csrf_token`      | TEXT              | सत्र के लिए CSRF टोकन                                       |
| `csrf_expires_at` | DATETIME          | CSRF टोकन समाप्ति                                            |

### ऑडिट लॉग तालिका {/* #audit-log-table */}

उपयोगकर्ता क्रियाएं और सिस्टम ईवेंट का ऑडिट ट्रेल संग्रहीत करता है।

#### Fields {/* #fields-5 */}

| Field           | Type                              | Description                                                       |
|-----------------|-----------------------------------|-------------------------------------------------------------------|
| `id`            | INTEGER PRIMARY KEY AUTOINCREMENT | अद्वितीय ऑडिट लॉग प्रविष्टि पहचानकर्ता                                 |
| `timestamp`     | DATETIME                          | ईवेंट टाइमस्टैम्प                                                   |
| `user_id`       | TEXT                              | उपयोगकर्ता तालिका का संदर्भ (nullable)                               |
| `username`      | TEXT                              | क्रिया के समय उपयोगकर्ता नाम                                        |
| `action`        | TEXT NOT NULL                     | की गई क्रिया                                                  |
| `category`      | TEXT NOT NULL                     | क्रिया की श्रेणी (उदाहरण के लिए, 'authentication', 'settings', 'backup') |
| `target_type`   | TEXT                              | लक्ष्य का प्रकार (उदाहरण के लिए, 'server', 'backup', 'user')                 |
| `target_id`     | TEXT                              | लक्ष्य का पहचानकर्ता                                              |
| `details`       | TEXT                              | अतिरिक्त विवरण (JSON)                                         |
| `ip_address`    | TEXT                              | अनुरोधकर्ता का IP पता                                           |
| `user_agent`    | TEXT                              | यूज़र एजेंट स्ट्रिंग                                                 |
| `status`        | TEXT NOT NULL                     | क्रिया की स्थिति ('success', 'failure', 'error')                  |
| `error_message` | TEXT                              | यदि क्रिया विफल रही तो त्रुटि संदेश                                    |

### API कुंजियाँ तालिका {/* #api-keys-table */}

बाहरी HTTP API के लिए हैश की गई API कुंजियों को संग्रहीत करता है। प्लेनटेक्स्ट सीक्रेट निर्माण के समय एक बार दिखाया जाता है और इसे कभी नहीं संग्रहीत किया जाता है।

#### फ़ील्ड {/* #fields-6 */}

| फ़ील्ड          | प्रकार             | विवरण                                              |
|----------------|------------------|----------------------------------------------------------|
| `id`           | TEXT PRIMARY KEY | अद्वितीय कुंजी पहचानकर्ता                                    |
| `name`         | TEXT NOT NULL    | प्रदर्शन नाम                                             |
| `key_hash`     | TEXT UNIQUE      | सीक्रेट का SHA-256 हैश                               |
| `key_prefix`   | TEXT             | सीक्रेट के पहले चार वर्ण (फिंगरप्रिंट के लिए)   |
| `key_suffix`   | TEXT             | अंतिम चार वर्ण सीक्रेट के (फिंगरप्रिंट के लिए)    |
| `scope`        | TEXT NOT NULL    | `upload` या `read`                                       |
| `description`  | TEXT             | वैकल्पिक विवरण                                     |
| `enabled`      | INTEGER          | `1` जब कुंजी सक्रिय हो                               |
| `created_at`   | DATETIME         | बनाया गया टाइमस्टैम्प                                       |
| `created_by`   | TEXT             | कुंजी बनाने वाले व्यवस्थापक का उपयोगकर्ता आईडी         |
| `expires_at`   | DATETIME         | वैकल्पिक समाप्ति                                          |
| `last_used_at` | DATETIME         | अंतिम सफल उपयोग                                      |
| `usage_count`  | INTEGER          | सफल उपयोग की संख्या                                     |
| `group_id`     | TEXT             | रीड या अपलोड कुंजी के लिए वैकल्पिक समूह। Null का अर्थ है सभी सर्वर। समूह को हटाने से कुंजी अक्षम हो जाती है और यह मान बना रहता है |

`configurations` तालिका में संबंधित कॉन्फ़िगरेशन कुंजियाँ: `external_api_require_api_key`, `ip_trusted_proxies`, `admin_ip_allowlist`, `external_api_ip_allowlist`, `upload_limits`।

### दैनिक सारांश डिलीवरी तालिका {/* #daily-summary-deliveries-table */}

दैनिक सारांश ईमेल डिलीवरी के लिए प्रति-चैनल लेजर। पुरानी पंक्तियों में पिछले रिलीज़ का `ntfy` चैनल शामिल हो सकता है। प्रत्येक निर्धारित घटना (या अद्वितीय मैन्युअल सेंड) के लिए प्रति चैनल अधिकतम एक पंक्ति होती है। रेंडर किए गए पेलोड को भेजने से पहले संग्रहीत किया जाता है ताकि पुनः प्रयास करने पर वही स्नैपशॉट बना रहे। 30 दिनों से पुरानी पंक्तियों को हटा दिया जाता है।

यदि कोई प्रदाता संदेश स्वीकार करने के बाद लेकिन सफलता दर्ज होने से पहले प्रक्रिया समाप्त हो जाती है, तो उस चैनल का पुनः प्रयास किया जा सकता है (कम से कम एक बार)।

#### फ़ील्ड {/* #fields-7 */}

| फ़ील्ड              | प्रकार             | विवरण                                                                 |
|--------------------|------------------|-----------------------------------------------------------------------------|
| `id`               | TEXT PRIMARY KEY | अद्वितीय डिलीवरी पहचानकर्ता                                                  |
| `occurrence_key`   | TEXT NOT NULL    | निर्धारित कुंजी `scheduled:UTC:{date}:{HH:mm}` या `manual:{uuid}`             |
| `channel`          | TEXT NOT NULL    | `email` या `ntfy`                                                           |
| `trigger`          | TEXT NOT NULL    | `scheduled`, `manual`, या `retry`                                           |
| `summary_date`     | TEXT NOT NULL    | स्नैपशॉट के लिए स्थानीय कैलेंडर दिनांक                                        |
| `time_zone`        | TEXT NOT NULL    | IANA टाइमज़ोन सहेजा गया                                                         |
| `payload_json`     | TEXT             | रेंडर किया गया विषय, HTML, टेक्स्ट, और NTFY फ़ील्ड                               |
| `state`            | TEXT NOT NULL    | `pending`, `sending`, `sent`, या `failed`                                   |
| `attempt_count`    | INTEGER          | डिलीवरी के प्रयास                                                           |
| `next_retry_at`    | DATETIME         | जब किसी विफल चैनल का दावा फिर से किया जा सकता है                                  |
| `lease_expires_at` | DATETIME         | लीज़ का दावा; एक पुरानी लीज़ को रिकवर किया जा सकता है                                 |
| `error`            | TEXT             | अंतिम त्रुटि, यदि कोई हो                                                          |
| `created_at`       | DATETIME         | पंक्ति निर्माण टाइमस्टैम्प                                                      |
| `updated_at`       | DATETIME         | अंतिम अपडेट टाइमस्टैम्प                                                       |
| `sent_at`          | DATETIME         | सफलता टाइमस्टैम्प                                                           |
| `report_kind`      | TEXT NOT NULL    | `full` व्यवस्थापक सारांश के लिए, `group` समूह सारांश के लिए          |
| `group_report_id`  | TEXT             | समूह रिपोर्ट जिसने समूह पंक्ति तैयार की                                     |
| `group_id`         | TEXT             | समूह पंक्ति के बनाए जाने पर कैप्चर की गई समूह आईडी                           |
| `group_name`       | TEXT             | समूह का नाम जिसे समूह पंक्ति के बनाए जाने पर बनाया गया था |
| `scope_json`       | TEXT             | समूह स्नैपशॉट में शामिल सर्वर आईडी                                    |
| `audience_fingerprint` | TEXT         | उन सर्वर आईडी और प्राप्तकर्ता का हैश। कोई पुनः प्रयास तब रुकता है जब यह मेल नहीं खाता है |
| `retry_blocked`    | INTEGER NOT NULL | `1` जब एक लंबित समूह पुनः प्रयास को भेजा गया नहीं होना चाहिए |

`(occurrence_key, channel)` पर एक अद्वितीय इंडेक्स एक ही चैनल पर एक ही घटना के डुप्लिकेट भेजने से रोकता है। समूह घटना कुंजियाँ `:group:{reportId}` जोड़ती हैं, इसलिए एक समूह रिपोर्ट उसी मिनट के लिए पूर्ण-सारांश पंक्ति को प्रतिस्थापित नहीं करती है।

`server_groups` समूह आईडी, अद्वितीय नाम, और बैकअप और अतिदेय ईमेल के लिए `notification_recipients_json` को संग्रहीत करता है। वह सूची दैनिक सारांश प्राप्तकर्ता से अलग है। `daily_summary_group_reports` प्रति समूह एक रिपोर्ट (`recipients_json`, सक्षम ध्वज, और अंतिम परिणाम) संग्रहीत करता है। `daily_summary_delivery_recipients` समूह डिलीवरी के लिए प्रत्येक प्राप्तकर्ता परिणाम को संग्रहीत करता है। किसी समूह को हटाने से सर्वर और उपयोगकर्ता संदर्भ साफ़ हो जाते हैं, उन API कुंजियाँ को अक्षम कर दिया जाता है जो समूह आईडी को संग्रहीत करती थीं और जिन्हें पढ़ा और अपलोड करें किया गया था, और रिपोर्ट पंक्ति हट जाती है। डिलीवरी पंक्तियाँ बनी रहती हैं।

## सत्र प्रबंधन {/* #session-management */}

### डेटाबेस-समर्थित सेशन स्टोरेज {/* #database-backed-session-storage */}

सेशन इन-मेमोरी फॉलबैक के साथ डेटाबेस में स्टोर किए जाते हैं:
- **प्राइमरी स्टोरेज**: डेटाबेस-आधारित सेशन्स टेबल
- **फॉलबैक**: इन-मेमोरी स्टोरेज (लिगेसी सपोर्ट या त्रुटि मामलों के लिए)
- **सेशन आईडी**: क्रिप्टोग्राफिक रूप से सुरक्षित रैंडम स्ट्रिंग
- **Expiration**: सत्र निर्माण से 90 दिन; लॉगिन एक नया सत्र शुरू करता है। प्रोडक्शन स्टार्टअप और डेटाबेस रिस्टोर मौजूदा सत्रों को साफ़ करें करते हैं।
- **CSRF Protection**: क्रॉस-साइट रिक्वेस्ट फोर्जरी सुरक्षा
- **Automatic Cleanup**: समाप्त सत्र स्वचालित रूप से हटा दिए जाते हैं

### सत्र API एंडपॉइंट {/* #session-api-endpoints */}

- `POST /api/session`: नया सत्र बनाएँ
- `GET /api/session`: मौजूदा सत्र को मान्य करें
- `DELETE /api/session`: सत्र नष्ट करें
- `GET /api/csrf`: CSRF टोकन प्राप्त करें

## इंडेक्स {/* #indexes */}

डेटाबेस में इष्टतम क्वेरी प्रदर्शन के लिए कई इंडेक्स शामिल हैं:

- **प्राइमरी की**: सभी तालिकाओं में प्राइमरी की इंडेक्स होते हैं
- **फॉरेन की**: बैकअप तालिका में सर्वर संदर्भ, सत्र और audit_log में उपयोगकर्ता संदर्भ
- **क्वेरी ऑप्टिमाइज़ेशन**: अक्सर क्वेरी किए जाने वाले फ़ील्ड पर इंडेक्स
- **दिनांक इंडेक्स**: समय-आधारित क्वेरी के लिए दिनांक फ़ील्ड पर इंडेक्स
- **उपयोगकर्ता इंडेक्स**: तेज़ उपयोगकर्ता लुकअप के लिए उपयोगकर्ता नाम इंडेक्स
- **सत्र इंडेक्स**: सत्र प्रबंधन के लिए समाप्ति और user_id इंडेक्स
- **ऑडिट इंडेक्स**: ऑडिट क्वेरी के लिए टाइमस्टैम्प, user_id, क्रिया, श्रेणी, और स्थिति इंडेक्स
- **API कुंजियाँ इंडेक्स**: प्रमाणीकरण के लिए अद्वितीय हैश, साथ ही सक्षम/स्कोप लुकअप

## संबंध {/* #relationships */}

- **सर्वर → सभी बैकअप**: वन-टू-मैनी संबंध
- **उपयोगकर्ता → सत्र**: वन-टू-मैनी संबंध (सत्र बिना उपयोगकर्ताओं के मौजूद हो सकते हैं)
- **उपयोगकर्ता → ऑडिट लॉग**: वन-टू-मैनी संबंध (ऑडिट प्रविष्टियाँ बिना उपयोगकर्ताओं के मौजूद हो सकती हैं)
- **उपयोगकर्ता → API कुंजियाँ**: `created_by` के माध्यम से वन-टू-मैनी संबंध (उपयोगकर्ता के हटाए जाने के बाद भी कुंजियाँ बनी रहती हैं)
- **सभी बैकअप → संदेश**: एम्बेडेड JSON सरणियाँ
- **कॉन्फ़िगरेशन**: की-वैल्यू स्टोरेज

## डेटा प्रकार {/* #data-types */}

- **TEXT**: स्ट्रिंग डेटा, JSON सरणियाँ
- **INTEGER**: संख्यात्मक डेटा, फ़ाइल गणना, आकार
- **REAL**: फ़्लोटिंग-पॉइंट संख्याएँ, अवधि
- **DATETIME**: टाइमस्टैम्प डेटा
- **BOOLEAN**: सही/गलत मान

## बैकअप स्थिति मान {/* #backup-status-values */}

- **सफलता**: बैकअप सफलतापूर्वक पूरा हुआ
- **चेतावनी**: बैकअप चेतावनियों के साथ पूरा हुआ
- **त्रुटि**: बैकअप त्रुटियों के साथ पूरा हुआ
- **Fatal**: बैकअप घातक रूप से विफल रहा

## सामान्य क्वेरी {/* #common-queries */}

### सर्वर के लिए नवीनतम बैकअप प्राप्त करें {/* #get-latest-backup-for-a-server */}

```sql
SELECT * FROM backups 
WHERE server_id = ? 
ORDER BY date DESC 
LIMIT 1;
```

### सर्वर के लिए सभी बैकअप प्राप्त करें {/* #get-all-backups-for-a-server */}

```sql
SELECT * FROM backups 
WHERE server_id = ? 
ORDER BY date DESC;
```

### सर्वर सारांश प्राप्त करें {/* #get-server-summary */}

```sql
SELECT 
  s.name,
  s.alias,
  COUNT(b.id) as backup_count,
  MAX(b.date) as last_backup,
  b.status as last_status
FROM servers s
LEFT JOIN backups b ON s.id = b.server_id
GROUP BY s.id;
```

### समग्र सारांश प्राप्त करें {/* #get-overall-summary */}

```sql
SELECT 
  COUNT(DISTINCT s.id) as total_servers,
  COUNT(b.id) as total_backups_runs,
  COUNT(DISTINCT s.id || ':' || b.backup_name) as total_backups,
  COALESCE(SUM(b.uploaded_size), 0) as total_uploaded_size,
  (
    SELECT COALESCE(SUM(b2.known_file_size), 0)
    FROM backups b2
    INNER JOIN (
      SELECT server_id, MAX(date) as max_date
      FROM backups
      GROUP BY server_id
    ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
  ) as total_storage_used,
  (
    SELECT COALESCE(SUM(b2.size_of_examined_files), 0)
    FROM backups b2
    INNER JOIN (
      SELECT server_id, MAX(date) as max_date
      FROM backups
      GROUP BY server_id
    ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
  ) as total_backuped_size
FROM servers s
LEFT JOIN backups b ON b.server_id = s.id;
```

### डेटाबेस {/* #database-cleanup */}

```sql
-- Delete old backups (older than 30 days)
DELETE FROM backups 
WHERE date < datetime('now', '-30 days');

-- Delete servers with no backups
DELETE FROM servers 
WHERE id NOT IN (SELECT DISTINCT server_id FROM backups);
```

## JSON से डेटाबेस मैपिंग {/* #json-to-database-mapping */}

### API रिक्वेस्ट बॉडी से डेटाबेस कॉलम मैपिंग {/* #api-request-body-to-database-columns-mapping */}

जब duplicati HTTP POST के माध्यम से बैकअप डेटा भेजता है, तो JSON संरचना को डेटाबेस कॉलम में मैप किया जाता है:

```json
{
  "Data": {
    "ExaminedFiles": 15399,           // → examined_files
    "OpenedFiles": 1861,              // → opened_files
    "AddedFiles": 1861,               // → added_files
    "SizeOfExaminedFiles": 11086692615, // → size_of_examined_files
    "SizeOfOpenedFiles": 13450481,    // → size_of_opened_files
    "SizeOfAddedFiles": 13450481,     // → size_of_added_files
    "SizeOfModifiedFiles": 0,         // → size_of_modified_files
    "ParsedResult": "Success",        // → status
    "BeginTime": "2025-04-21T23:45:46.9712217Z", // → begin_time and date
    "Duration": "00:00:51.3856057",   // → duration_seconds (calculated)
    "WarningsActualLength": 0,        // → warnings_actual_length
    "ErrorsActualLength": 0           // → errors_actual_length
  },
  "Extra": {
    "machine-id": "66f5ffc7ff474a73a3c9cba4ac7bfb65", // → server_id
    "machine-name": "WSJ-SER5",       // → server name
    "backup-name": "WSJ-SER5 Local files", // → backup_name
    "backup-id": "DB-2"               // → backup_id
  }
}
```

**नोट**: बैकअप टेबल में `size` फ़ील्ड `SizeOfExaminedFiles` को स्टोर करता है और `uploaded_size` बैकअप ऑपरेशन से वास्तविक अपलोड किया गया/ट्रांसफर किया गया आकार स्टोर करता है।
