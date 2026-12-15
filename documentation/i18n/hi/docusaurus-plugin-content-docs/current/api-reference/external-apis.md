# बाहरी APIs {/* #external-apis */}

ये एंडपॉइंट अन्य एप्लिकेशन और इंटीग्रेशन, उदाहरण के लिए [Homepage](../user-guide/homepage-integration.md) द्वारा उपयोग के लिए डिज़ाइन किए गए हैं। ये CSRF से मुक्त हैं और सेशन कुकीज़ का उपयोग नहीं करते हैं।

ऑथेंटिकेशन वैकल्पिक है और डिफ़ॉल्ट रूप से बंद है। हालाँकि कुंजियाँ वैकल्पिक हैं, क्लाइंट कुंजी को छोड़ सकते हैं या भेज सकते हैं: एक वैध मैचिंग-स्कोप कुंजी स्वीकार और रिकॉर्ड की जाती है; एक खराब कुंजी को अनदेखा कर दिया जाता है और अनुरोध फिर भी आगे बढ़ता है। एक सर्वर समूह तक सीमित एक वैध रीड कुंजी, कुंजियों के वैकल्पिक होने पर भी उस समूह तक सीमित रहती है। बिना कुंजी वाले अनुरोध तब तक सभी सर्वर पढ़ सकते हैं जब तक कि **Require API keys** सक्षम न हो जाए। जब इसे [API कुंजियाँ](../user-guide/settings/api-keys-settings.md) में सक्षम किया जाता है, तो कुंजी को `?api_key=`, `X-Api-Key`, या `Authorization: Bearer` के रूप में भेजें। अपलोड कुंजियाँ केवल `POST /api/upload` पर काम करती हैं। रीड कुंजियाँ केवल `/api/summary` और `/api/lastbackup*` पर काम करती हैं। एक नई अपलोड या रीड कुंजी को एक समूह तक सीमित किया जा सकता है, और वह सीमा कुंजियों के वैकल्पिक होने पर भी बनी रहती है। एक समूह-स्कोप वाली रीड कुंजी केवल उस समूह के सर्वर की गणना करती है और उन्हें लौटाती है। एक समूह-स्कोप वाली अपलोड कुंजी केवल उस समूह के सर्वर को स्वीकार करती है, और जिस सर्वर की रिपोर्ट वह पहली बार देती है, उसे उस समूह में बनाया जाता है। समूह के बाहर का एक सर्वर उसी 'not-found' प्रतिक्रिया का उपयोग करता है जो एक अनुपस्थित सर्वर के लिए होती है। क्वेरी-स्ट्रिंग कुंजियाँ रिवर्स-प्रॉक्सी एक्सेस लॉग में दिखाई देती हैं।

एक [IP अनुमति सूची](../user-guide/settings/ip-allowlist-settings.md) भी इन रास्तों को प्रतिबंधित कर सकती है। `/api/health` और `/api/ping` सार्वजनिक रहते हैं जब दोनों सूचियाँ बंद होती हैं; जब कोई भी सूची सक्षम होती है तो वे एडमिन या बाहरी सूची से लूपबैक और CIDRs को स्वीकार करते हैं, और गैर-लूपबैक क्लाइंट्स की दर सीमित (rate-limited) होती है।

## कुल सारांश प्राप्त करें - `/api/summary` {/* #get-overall-summary---apisummary */}
- **Endpoint**: `/api/summary`
- **Method**: GET
- **Description**: बैकअप संचालन का सारांश प्राप्त करता है। एक अप्रतिबंधित रीड कुंजी, या कुंजियों के वैकल्पिक होने पर बिना कुंजी वाला अनुरोध, प्रत्येक सर्वर को शामिल करता है। एक समूह-स्कोप वाली रीड कुंजी में केवल उस समूह के सर्वर शामिल होते हैं। कुल योग उस फ़िल्टर के बाद गणना किए जाते हैं।
- **Response**:

  ```json
  {
    "totalServers": 3,
    "totalBackupsRuns": 9,
    "totalBackups": 9,
    "totalUploadedSize": 2397229507,
    "totalStorageUsed": 43346796938,
    "totalBackupSize": 126089687807,
    "overdueBackupsCount": 2,
    "secondsSinceLastBackup": 7200
  }
  ```

- **Error Responses**:
  - `401`: कुंजियों की आवश्यकता होने पर अनुपस्थित या अमान्य API कुंजी
  - `403`: कुंजी का स्कोप `read` नहीं है, या क्लाइंट IP बाहरी अनुमति सूची में नहीं है
  - `429`: रीड-API दर सीमा पार हो गई
  - `500`: सारांश डेटा लाने में आंतरिक सर्वर त्रुटि
- **Notes**:
  - संस्करण 0.5.x में, फ़ील्ड `totalBackupedSize` को `totalBackupSize` द्वारा प्रतिस्थापित किया गया था
  - संस्करण 0.7.x में, फ़ील्ड `totalMachines` को `totalServers` द्वारा प्रतिस्थापित किया गया था
  - फ़ील्ड `overdueBackupsCount` वर्तमान में अतिदेय (Overdue) बैकअप की संख्या दिखाता है
  - फ़ील्ड `secondsSinceLastBackup` सभी सर्वरों पर अंतिम बैकअप के बाद से सेकंड में समय दिखाता है
  - डेटा लाने में विफल होने पर शून्य के साथ फ़ॉलबैक प्रतिक्रिया लौटाता है
  - **Note**: आंतरिक डैशबोर्ड उपयोग के लिए, `/api/dashboard` का उपयोग करने पर विचार करें जिसमें यह डेटा और अतिरिक्त जानकारी शामिल है

## नवीनतम बैकअप प्राप्त करें - `/api/lastbackup/:serverId` {/* #get-latest-backup---apilastbackupserverid */}
- **Endpoint**: `/api/lastbackup/:serverId`
- **Method**: GET
- **Description**: किसी विशिष्ट सर्वर के लिए नवीनतम बैकअप जानकारी प्राप्त करता है। एक समूह-स्कोप वाली रीड कुंजी को अपने समूह के बाहर के सर्वर के लिए वही 'not-found' प्रतिक्रिया मिलती है जो मौजूद न होने वाले सर्वर के लिए मिलती है।
- **Parameters**:
  - `serverId`: सर्वर पहचानकर्ता (ID या नाम)

:::note
सर्वर पहचानकर्ता URL एन्कोडेड होना चाहिए।
:::

- **Response**:

  ```json
  {
    "server": {
      "id": "unique-server-id",
      "name": "Server Name",
      "backup_name": "Backup Name",
      "backup_id": "backup-id",
      "created_at": "2024-03-20T10:00:00Z"
    },
    "latest_backup": {
      "id": "backup-id",
      "server_id": "unique-server-id",
      "name": "Backup Name",
      "date": "2024-03-20T10:00:00Z",
      "status": "Success",
      "warnings": 0,
      "errors": 0,
      "messages": 150,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "uploadedSize": 331318892,
      "duration": "00:38:31",
      "duration_seconds": 2311.6018052,
      "durationInMinutes": 38.52669675333333,
      "knownFileSize": 27203688543,
      "backup_list_count": 10,
      "messages_array": ["message1", "message2"],
      "warnings_array": ["warning1"],
      "errors_array": [],
      "available_backups": ["v1", "v2", "v3"]
    },
    "status": 200
  }
  ```

- **Error Responses**:
  - `401`: कुंजियों की आवश्यकता होने पर अनुपस्थित या अमान्य API कुंजी
  - `403`: कुंजी का स्कोप `read` नहीं है, या क्लाइंट IP बाहरी अनुमति सूची में नहीं है
  - `404`: सर्वर नहीं मिला
  - `429`: रीड-API दर सीमा पार हो गई
  - `500`: आंतरिक सर्वर त्रुटि
- **Notes**:
  - संस्करण 0.7.x में, प्रतिक्रिया ऑब्जेक्ट कुंजी `machine` से बदलकर `server` हो गई
  - सर्वर पहचानकर्ता ID या नाम दोनों हो सकता है
  - यदि कोई बैकअप मौजूद नहीं है तो latest_backup के लिए null लौटाता है
  - कैशिंग को रोकने के लिए कैश कंट्रोल हेडर शामिल करता है

## नवीनतम बैकअप प्राप्त करें - `/api/lastbackups/:serverId` {/* #get-latest-backups---apilastbackupsserverid */}
- **Endpoint**: `/api/lastbackups/:serverId`
- **Method**: GET
- **Description**: किसी विशिष्ट सर्वर पर सभी कॉन्फ़िगर किए गए बैकअप (जैसे 'Files', 'Databases') के लिए नवीनतम बैकअप जानकारी प्राप्त करता है। एक समूह-स्कोप वाली रीड कुंजी को अपने समूह के बाहर के सर्वर के लिए वही 'not-found' प्रतिक्रिया मिलती है जो मौजूद न होने वाले सर्वर के लिए मिलती है।
- **Parameters**:
  - `serverId`: सर्वर पहचानकर्ता (ID या नाम)

:::note
सर्वर पहचानकर्ता URL एन्कोडेड होना चाहिए।
:::

- **Response**:

  ```json
  {
    "server": {
      "id": "unique-server-id",
      "name": "Server Name",
      "backup_name": "Default Backup",
      "backup_id": "backup-id",
      "created_at": "2024-03-20T10:00:00Z"
    },
    "latest_backups": [
      {
        "id": "backup1",
        "server_id": "unique-server-id",
        "name": "Files",
        "date": "2024-03-20T10:00:00Z",
        "status": "Success",
        "warnings": 0,
        "errors": 0,
        "messages": 150,
        "fileCount": 249426,
        "fileSize": 113395849938,
        "uploadedSize": 331318892,
        "duration": "00:38:31",
        "duration_seconds": 2311.6018052,
        "durationInMinutes": 38.52669675333333,
        "knownFileSize": 27203688543,
        "backup_list_count": 10,
        "messages_array": "[\"message1\", \"message2\"]",
        "warnings_array": "[\"warning1\"]",
        "errors_array": "[]",
        "available_backups": ["v1", "v2", "v3"]
      },
      {
        "id": "backup2",
        "server_id": "unique-server-id",
        "name": "Databases",
        "date": "2024-03-20T11:00:00Z",
        "status": "Success",
        "warnings": 1,
        "errors": 0,
        "messages": 75,
        "fileCount": 125000,
        "fileSize": 56789012345,
        "uploadedSize": 123456789,
        "duration": "00:25:15",
        "duration_seconds": 1515.1234567,
        "durationInMinutes": 25.25205761166667,
        "knownFileSize": 12345678901,
        "backup_list_count": 5,
        "messages_array": ["message1"],
        "warnings_array": ["warning1"],
        "errors_array": [],
        "available_backups": ["v1", "v2"]
      }
    ],
    "backup_jobs_count": 2,
    "backup_names": ["Files", "Databases"],
    "status": 200
  }
  ```

- **त्रुटि** प्रतिक्रियाएं:
  - `401`: API कुंजी अनुपस्थित या अमान्य है जब कुंजियों की आवश्यकता होती है
  - `403`: कुंजी का स्कोप `read` नहीं है, या क्लाइंट IP बाहरी अनुमति सूची में नहीं है
  - `404`: सर्वर नहीं मिला
  - `429`: Read-API दर सीमा पार हो गई
  - `500`: आंतरिक सर्वर त्रुटि
- **नोट्स**:
  - संस्करण 0.7.x में, प्रतिक्रिया ऑब्जेक्ट कुंजी `machine` से बदलकर `server` हो गई, और `backup_types_count` फ़ील्ड का नाम बदलकर `backup_jobs_count` कर दिया गया
  - सर्वर पहचानकर्ता ID या नाम हो सकता है
  - सर्वर के प्रत्येक बैकअप जॉब (backup_name) के लिए नवीनतम बैकअप लौटाता है
  - `/api/lastbackup/:serverId` के विपरीत जो सर्वर का केवल एक सबसे हालिया बैकअप लौटाता है (बैकअप जॉब से स्वतंत्र)
  - कैशिंग को रोकने के लिए कैश कंट्रोल हेडर शामिल करता है

## बैकअप डेटा अपलोड करें - `/api/upload` {/* #upload-backup-data---apiupload */}
- **एंडपॉइंट**: `/api/upload`
- **विधि**: POST
- **विवरण**: सर्वर के लिए बैकअप ऑपरेशन डेटा अपलोड करता है। डुप्लिकेट बैकअप रन का पता लगाने का समर्थन करता है और सूचनाएं भेजता है।
- **अनुरोध बॉडी**: duplicati द्वारा निम्नलिखित विकल्पों के साथ भेजा गया JSON:

  ```bash
  --send-http-json-urls=http://my.local.server:9666/api/upload?api_key=YOUR_UPLOAD_KEY
  --send-http-log-level=Information
  --send-http-max-log-lines=500
  --allow-paths-in-log-messages=true
```

2.0.9.106 से पुराने duplicati पर, `--send-http-result-output-format=Json` के साथ `--send-http-url` का उपयोग करें। [Duplicati सर्वर कॉन्फ़िगरेशन](../installation/duplicati-server-configuration.md) देखें।

- **Response**:

  ```json
  {
    "success": true
  }
  ```

- **त्रुटि** प्रतिक्रियाएं:
  - `400`: Extra या Data अनुभागों में आवश्यक फ़ील्ड अनुपस्थित हैं, या अमान्य MainOperation है
  - `401`: API कुंजी अनुपस्थित या अमान्य है जब कुंजियों की आवश्यकता होती है
  - `403`: कुंजी का स्कोप `upload` नहीं है, या क्लाइंट IP बाहरी अनुमति सूची में नहीं है
  - `404`: अपलोड कुंजी एक समूह तक सीमित है, और यह सर्वर एक अलग समूह से संबंधित है
  - `409`: डुप्लिकेट बैकअप डेटा (अनदेखा किया गया)
  - `413`: अनुरोध बॉडी कॉन्फ़िगर की गई अपलोड आकार सीमा (डिफ़ॉल्ट 5 MB) से अधिक है
  - `429`: अपलोड या प्रमाणीकरण-विफलता दर सीमा पार हो गई (`Retry-After` सेट है)
  - `500`: बैकअप डेटा संसाधित करने में सर्वर त्रुटि
- **नोट्स**:
  - केवल बैकअप ऑपरेशनों को संसाधित करता है (MainOperation "Backup" होना चाहिए)
  - Extra अनुभाग में आवश्यक फ़ील्ड को मान्य करता है: machine-id, machine-name, backup-name, backup-id
  - Data अनुभाग में आवश्यक फ़ील्ड को मान्य करता है: ParsedResult, BeginTime, Duration
  - स्वचालित रूप से डुप्लिकेट बैकअप रन का पता लगाता है और 409 स्थिति लौटाता है
  - सफल बैकअप प्रविष्टि के बाद सूचनाएं भेजता है (यदि कॉन्फ़िगर किया गया हो)
  - डिबगिंग के लिए डेवलपमेंट मोड में प्रोजेक्ट के रूट में `data` निर्देशिका में एक फ़ाइल में अनुरोध डेटा लॉग करता है
  - डेटा स्थिरता के लिए ट्रांजेक्शन का उपयोग करता है
