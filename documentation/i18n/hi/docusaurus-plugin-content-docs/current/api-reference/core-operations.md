# मुख्य संचालन {/* #core-operations */}

## डैशबोर्ड डेटा प्राप्त करें (समेकित) - `/api/dashboard` {/* #get-dashboard-data-consolidated---apidashboard */}
- **एंडपॉइंट**: `/api/dashboard`
- **विधि**: GET
- **विवरण**: साइन-इन किए हुए उपयोगकर्ता को दिखने वाले सर्वर सारांश और कुल योग, साथ ही सक्रिय ग्रुप स्कोप लौटाता है। चार्ट डेटा अलग से प्राप्त किया जाता है।
- **Authentication**: एक प्रमाणित सत्र की आवश्यकता है। इस GET के लिए किसी CSRF टोकन की आवश्यकता नहीं है।
- **Query Parameters**:
  - `group` (वैकल्पिक): एक सर्वर समूह ID, `ungrouped`, या `all`। इसे छोड़ दें या साइन-इन किए गए उपयोगकर्ता को दिखाई देने वाले सभी सर्वर को शामिल करने के लिए `all` का उपयोग करें। किसी समूह का चयन करने से उस उपयोगकर्ता का सर्वर एक्सेस कभी नहीं बढ़ता है।
- **Response**:

  ```json
  {
    "serversSummary": [
      {
        "id": "server-id",
        "name": "Server Name",
        "server_url": "https://duplicati.example.com",
        "alias": "",
        "note": "",
        "groupId": "group-id",
        "groupName": "Office",
        "hasPassword": false,
        "backupInfo": [
          {
            "name": "Backup Name",
            "lastBackupDate": "2024-03-20T10:00:00Z",
            "lastBackupId": "backup-id",
            "lastBackupStatus": "Success",
            "lastBackupDuration": "00:38:31",
            "lastBackupListCount": 1,
            "backupCount": 15,
            "statusHistory": ["Warning", "Success"],
            "fileCount": 1500,
            "fileSize": 126089687807,
            "storageSize": 43346796938,
            "uploadedSize": 2397229507,
            "warnings": 0,
            "errors": 0,
            "isBackupOverdue": false,
            "notificationEvent": "warnings",
            "expectedBackupDate": "2024-03-21T10:00:00Z",
            "expectedBackupElapsed": "22 hours",
            "lastNotificationSent": "N/A",
            "availableBackups": ["2024-03-20T10:00:00Z"],
            "duplicatiVersion": {
              "raw": "2.4.0.0",
              "versionNumber": "2.4.0.0",
              "channel": null,
              "latestVersionNumber": null,
              "comparison": "unavailable"
            }
          }
        ],
        "totalBackupCount": 15,
        "totalStorageSize": 43346796938,
        "totalFileCount": 1500,
        "totalFileSize": 126089687807,
        "totalUploadedSize": 2397229507,
        "haveOverdueBackups": false,
        "lastBackupDate": "2024-03-20T10:00:00Z",
        "lastBackupStatus": "Success",
        "lastBackupDuration": "00:38:31",
        "lastBackupListCount": 1,
        "lastBackupName": "Backup Name",
        "lastBackupId": "backup-id",
        "lastOverdueCheck": "2024-03-20T12:00:00Z",
        "backupNames": ["Backup Name"],
        "backendVersion": "2.4.0.0",
        "duplicatiVersion": {
          "raw": "2.4.0.0",
          "versionNumber": "2.4.0.0",
          "channel": null,
          "latestVersionNumber": null,
          "comparison": "unavailable"
        }
      }
    ],
    "overallSummary": {
      "totalServers": 1,
      "totalBackups": 1,
      "totalBackupsRuns": 15,
      "totalUploadedSize": 2397229507,
      "totalStorageUsed": 43346796938,
      "totalBackupSize": 126089687807,
      "overdueBackupsCount": 0,
      "secondsSinceLastBackup": 7200
    },
    "groupScope": {
      "status": "group",
      "groupId": "group-id",
      "groupName": "Office"
    }
  }
  ```

- **त्रुटि रिस्पॉन्स**:
  - `401`: अनुपस्थित या अमान्य ऑथेंटिकेटेड सेशन
  - `500`: डैशबोर्ड डेटा फ़ेच करते समय सर्वर त्रुटि
- **नोट्स**:
  - `groupScope.status`, `all`, `group`, `ungrouped`, या `unavailable` है। एक अनुपस्थित या दुर्गम अनुरोधित समूह खाली सर्वर सूची और शून्य टोटल के साथ `unavailable` लौटाता है।
  - `secondsSinceLastBackup` को वर्तमान स्कोप के भीतर मापा जाता है और जब इसमें कोई बैकअप नहीं होता है तो यह `null` होता है।
  - चार्ट के लिए [aggregated chart data](chart-data-apis.md#get-aggregated-chart-data---apichart-dataaggregated) और इंटीग्रेशन के लिए [external summary](external-apis.md) का उपयोग करें।

## सभी सर्वर प्राप्त करें - `/api/servers` {/* #get-all-servers---apiservers */}
- **एंडपॉइंट**: `/api/servers`
- **मेथड**: GET
- **विवरण**: साइन-इन किए हुए उपयोगकर्ता को दिखने वाले सर्वर की सूची देता है। वैकल्पिक रूप से इसमें बैकअप जानकारी शामिल होती है।
- **प्रमाणीकरण**: एक प्रमाणित सत्र की आवश्यकता है। इस GET के लिए किसी CSRF टोकन की आवश्यकता नहीं है।
- **क्वेरी पैरामीटर**:
  - `includeBackups` (वैकल्पिक): प्रत्येक सर्वर के लिए बैकअप जानकारी शामिल करने हेतु `true` पर सेट करें
- **प्रतिक्रिया** (पैरामीटर के बिना):

  ```json
  [
    {
      "id": "server-id",
      "name": "Server Name",
      "alias": "Server Alias",
      "note": "Additional notes about the server",
      "groupId": "group-id",
      "groupName": "Office"
    }
  ]
  ```

- **Response** (`includeBackups=true` के साथ):

  ```json
  [
    {
      "id": "server-id",
      "name": "Server Name",
      "backupName": "Backup Name",
      "server_url": "http://localhost:8200",
      "alias": "Server Alias",
      "note": "Additional notes about the server",
      "groupId": "group-id",
      "groupName": "Office",
      "hasPassword": true
    }
  ]
  ```

- **त्रुटि प्रतिक्रियाएं**:
  - `401`: अनुपस्थित या अमान्य प्रमाणित सत्र
  - `500`: सर्वर प्राप्त करने में सर्वर त्रुटि
- **नोट्स**:
  - `groupId` और `groupName` अनग्रुप किया गया सर्वर के लिए `null` हैं।
  - जब `includeBackups=true`, तब URL और पासवर्ड स्थिति के साथ सर्वर-बैकअप संयोजन लौटाता है
  - पिछले `/api/servers-with-backups` एंडपॉइंट को समेकित करता है (जिसे हटा दिया गया है)
  - सर्वर चयन, प्रदर्शन और कॉन्फ़िगरेशन उद्देश्यों के लिए उपयोग किया जाता है
  - यह इंगित करने के लिए कि क्या सर्वर में पासवर्ड संग्रहीत है, `hasPassword` फ़ील्ड शामिल है

## सर्वर विवरण प्राप्त करें - `/api/servers/:id` {/* #get-server-details---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Method**: GET
- **Description**: किसी विशिष्ट सर्वर के बारे में जानकारी प्राप्त करता है। बुनियादी सर्वर जानकारी या बैकअप और चार्ट डेटा सहित विस्तृत जानकारी लौटा सकता है।
- **प्रमाणीकरण**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **पैरामीटर**:
  - `id`: सर्वर पहचानकर्ता
- **क्वेरी पैरामीटर**:
  - `includeBackups` (वैकल्पिक): बैकअप डेटा शामिल करने के लिए `true` पर सेट करें
  - `includeChartData` (वैकल्पिक): चार्ट डेटा शामिल करने के लिए `true` पर सेट करें
- **प्रतिक्रिया** (बिना पैरामीटर के):

  ```json
  {
    "id": "server-id",
    "name": "Server Name",
    "alias": "Server Alias",
    "note": "Additional notes about the server",
    "server_url": "http://localhost:8200"
  }
  ```

- **Response** (पैरामीटर के साथ):

  ```json
  {
    "id": "server-id",
    "name": "Server Name",
    "alias": "Server Alias",
    "note": "Additional notes about the server",
    "server_url": "http://localhost:8200",
    "backups": [
      { ... }
    ],
    "chartData": [
      { ... }
    ]
  }
  ```

- **त्रुटि प्रतिक्रियाएं**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `404`: सर्वर नहीं मिला
  - `500`: सर्वर विवरण प्राप्त करने में सर्वर त्रुटि
- **नोट्स**:
  - जब कोई क्वेरी पैरामीटर प्रदान नहीं किया जाता है, तो यह बुनियादी सर्वर जानकारी लौटाता है
  - `includeBackups` या `includeChartData` को `true` पर सेट करने से बैकअप और chartData सहित पूर्ण सर्वर डेटा प्राप्त होता है
  - सर्वर सेटिंग्स और विवरण दृश्यों के लिए उपयोग किया जाता है

## सर्वर अपडेट करें - `/api/servers/:id` {/* #update-server---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Method**: PATCH
- **Description**: सर्वर उपनाम, नोट और सर्वर URL सहित सर्वर विवरण अपडेट करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Parameters**:
  - `id`: सर्वर पहचानकर्ता
- **Request Body**:

  ```json
  {
    "server_url": "http://localhost:8200",
    "alias": "Server Alias",
    "note": "Additional notes about the server"
  }
  ```

- **Response**:

  ```json
  {
    "message": "Server updated successfully",
    "serverId": "server-id",
    "server_url": "http://localhost:8200",
    "alias": "Server Alias",
    "note": "Additional notes about the server"
  }
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `404`: सर्वर नहीं मिला
  - `500`: अपडेट के दौरान सर्वर त्रुटि
- **Notes**:
  - सर्वर उपनाम, नोट और सर्वर URL अपडेट करता है
  - सभी फ़ील्ड वैकल्पिक हैं
  - सभी फ़ील्ड के लिए खाली स्ट्रिंग की अनुमति है

## सर्वर हटाएं - `/api/servers/:id` {/* #delete-server---apiserversid */}
- **Endpoint**: `/api/servers/:id`
- **Method**: DELETE
- **Description**: एक सर्वर और उसके सभी संबंधित बैकअप को हटा देता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Parameters**:
  - `id`: सर्वर पहचानकर्ता

- **Response**:

  ```json
  {
    "message": "Successfully deleted server and 15 backups",
    "status": 200,
    "changes": {
      "backupChanges": 15,
      "serverChanges": 1
    }
  }
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `404`: सर्वर नहीं मिला
  - `500`: हटाने के दौरान सर्वर त्रुटि
- **Notes**: 
  - यह ऑपरेशन अपरिवर्तनीय है
  - सर्वर से संबंधित सभी बैकअप डेटा स्थायी रूप से हटा दिए जाएंगे
  - सर्वर रिकॉर्ड को भी हटा दिया जाएगा
  - हटाए गए बैकअप और सर्वर की संख्या लौटाता है

## अतिदेय जानकारी के साथ सर्वर डेटा प्राप्त करें - `/api/detail/:serverId` {/* #get-server-data-with-overdue-info---apidetailserverid */}
- **Endpoint**: `/api/detail/:serverId`
- **Method**: GET
- **Description**: अतिदेय बैकअप स्थिति सहित विस्तृत सर्वर जानकारी प्राप्त करता है।
- **Parameters**:
  - `serverId`: सर्वर पहचानकर्ता

- **Response**:

  ```json
  {
    "server": {
      "id": "server-id",
      "name": "Server Name",
      "backups": [...]
    },
    "overdueBackups": [
      {
        "serverName": "Server Name",
        "backupName": "Backup Name",
        "lastBackupDate": "2024-03-20T10:00:00Z",
        "lastNotificationSent": "2024-03-20T12:00:00Z",
        "notificationEvent": "all",
        "expectedBackupDate": "2024-03-21T10:00:00Z",
        "expectedBackupElapsed": "2 hours ago"
      }
    ],
    "lastOverdueCheck": "2024-03-20T12:00:00Z"
  }
  ```

- **Error Responses**:
  - `404`: सर्वर नहीं मिला
  - `500`: सर्वर विवरण लाने में सर्वर त्रुटि
- **Notes**:
  - अतिदेय बैकअप जानकारी के साथ सर्वर डेटा लौटाता है
  - इसमें अतिदेय बैकअप विवरण और टाइमस्टैम्प शामिल हैं
  - अतिदेय बैकअप प्रबंधन और निगरानी के लिए उपयोग किया जाता है

## डुप्लिकेट सर्वर प्राप्त करें - `/api/servers/duplicates` {/* #get-duplicate-servers---apiserversduplicates */}
- **Endpoint**: `/api/servers/duplicates`
- **Method**: GET
- **Description**: मशीन ID के आधार पर डुप्लिकेट सर्वर की सूची प्राप्त करता है। डुप्लिकेट सर्वर वे सर्वर हैं जो एक ही मशीन ID साझा करते हैं लेकिन डेटाबेस में अलग रिकॉर्ड के रूप में संग्रहीत होते हैं।
- **Authentication**: वैध सत्र, CSRF टोकन, और व्यवस्थापक पहुंच की आवश्यकता है
- **Response**:

  ```json
  [
    {
      "machineId": "machine-id-123",
      "servers": [
        {
          "id": "server-id-1",
          "name": "Server Name 1",
          "alias": "Server Alias 1",
          "server_url": "http://localhost:8200",
          "backupCount": 5
        },
        {
          "id": "server-id-2",
          "name": "Server Name 2",
          "alias": "Server Alias 2",
          "server_url": "http://localhost:8200",
          "backupCount": 3
        }
      ]
    }
  ]
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: व्यवस्थापक पहुंच आवश्यक है
  - `500`: डुप्लिकेट सर्वर लाने में सर्वर त्रुटि
- **Notes**:
  - केवल व्यवस्थापक ही इस एंडपॉइंट तक पहुंच सकते हैं
  - सर्वर के उन समूहों को लौटाता है जो एक ही मशीन ID साझा करते हैं
  - प्रत्येक समूह में एक ही मशीन ID वाले सभी सर्वर शामिल होते हैं
  - डुप्लिकेट सर्वर रिकॉर्ड की पहचान करने और उन्हें मर्ज करने के लिए उपयोग किया जाता है
  - प्रत्येक डुप्लिकेट के लिए सर्वर विवरण और बैकअप गणना शामिल है

## सर्वर मर्ज करें - `/api/servers/merge` {/* #merge-servers---apiserversmerge */}
- **Endpoint**: `/api/servers/merge`
- **Method**: POST
- **Description**: कई सर्वरों को एक लक्ष्य सर्वर में मर्ज करता है। स्रोत सर्वरों से सभी बैकअप लक्ष्य सर्वर में स्थानांतरित कर दिए जाते हैं, और स्रोत सर्वर हटा दिए जाते हैं।
- **Authentication**: वैध सत्र, CSRF टोकन, और व्यवस्थापक पहुंच की आवश्यकता है
- **Request Body**:

  ```json
  {
    "oldServerIds": ["server-id-1", "server-id-2"],
    "targetServerId": "server-id-3"
  }
  ```

- **Response**:

  ```json
  {
    "success": true,
    "message": "Successfully merged 2 server(s) into target server",
    "backupIdsNormalized": 1
  }
  ```

- **Error Responses**:
  - `400`: अमान्य अनुरोध बॉडी, आवश्यक फ़ील्ड गायब हैं, या लक्ष्य सर्वर मर्ज किए जाने वाले सर्वरों की सूची में है
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: व्यवस्थापक पहुंच आवश्यक है
  - `500`: मर्ज ऑपरेशन के दौरान सर्वर त्रुटि
- **Notes**:
  - केवल व्यवस्थापक ही मर्ज ऑपरेशन कर सकते हैं
  - लक्ष्य सर्वर मर्ज किए जाने वाले सर्वरों की सूची में नहीं होना चाहिए
  - स्रोत सर्वरों से सभी बैकअप लक्ष्य सर्वर में स्थानांतरित कर दिए जाते हैं
  - मर्ज किए गए सर्वर पर एक ही `backup_name` के लिए डुप्लिकेट `backup_id` मानों को सबसे हालिया बैकअप पंक्ति की ID पर सामान्यीकृत किया जाता है
  - सफल मर्ज के बाद स्रोत सर्वर हटा दिए जाते हैं
  - यह ऑपरेशन अपरिवर्तनीय है
  - डुप्लिकेट सर्वर रिकॉर्ड को समेकित करने के लिए उपयोग किया जाता है
  - यह सत्यापित करता है कि oldServerIds एक गैर-रिक्त ऐरे है
  - यह सत्यापित करता है कि targetServerId प्रदान किया गया है और एक स्ट्रिंग है
