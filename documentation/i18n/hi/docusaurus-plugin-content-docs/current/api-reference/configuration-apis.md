# कॉन्फ़िगरेशन प्रबंधन {/* #configuration-management */}

## ईमेल कॉन्फ़िगरेशन प्राप्त करें - `/api/configuration/email` {/* #get-email-configuration---apiconfigurationemail */}
- **Endpoint**: `/api/configuration/email`
- **Method**: GET
- **Description**: वर्तमान ईमेल सूचनाएं कॉन्फ़िगरेशन और यह पुनर्प्राप्त करता है कि क्या ईमेल सूचनाएं सक्षम/कॉन्फ़िगर हैं।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Response** (कॉन्फ़िगर किया गया):

  ```json
  {
    "configured": true,
    "config": {
      "host": "smtp.example.com",
      "port": 465,
      "connectionType": "ssl",
      "username": "user@example.com",
      "mailto": "admin@example.com",
      "senderName": "duplistatus",
      "fromAddress": "user@example.com",
      "requireAuth": true,
      "hasPassword": true
    },
    "message": "Email is configured and ready to use."
  }
  ```

- **Response** (कॉन्फ़िगर नहीं है):

  ```json
  {
    "configured": false,
    "config": null,
    "message": "Email is not configured. Please configure SMTP settings."
  }
  ```

- **त्रुटियाँ**:
  - `400`: मास्टर की अमान्य है - सभी एन्क्रिप्टेड पासवर्ड और सेटिंग्स को पुन: कॉन्फ़िगर किया जाना चाहिए
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `500`: ईमेल कॉन्फ़िगरेशन प्राप्त करने में विफल
- **नोट्स**:
  - सुरक्षा के लिए पासवर्ड के बिना कॉन्फ़िगरेशन लौटाता है
  - यह इंगित करने के लिए कि क्या पासवर्ड सेट है, `hasPassword` फ़ील्ड शामिल करता है
  - `connectionType` (plain|starttls|ssl), `senderName`, `fromAddress`, और `requireAuth` फ़ील्ड शामिल करता है
  - यह इंगित करता है कि क्या परीक्षण और उत्पादन उपयोग के लिए ईमेल सूचनाएं उपलब्ध हैं
  - मास्टर की सत्यापन त्रुटियों को सुगमता से संभालता है

## ईमेल कॉन्फ़िगरेशन अपडेट करें - `/api/configuration/email` {/* #update-email-configuration---apiconfigurationemail */}
- **Endpoint**: `/api/configuration/email`
- **Method**: POST
- **Description**: SMTP ईमेल सूचनाएं कॉन्फ़िगरेशन को अपडेट करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "host": "smtp.example.com",
    "port": 465,
    "secure": true,
    "username": "user@example.com",
    "password": "password",
    "mailto": "admin@example.com"
  }
  ```

- **Response**:

  ```json
  {
    "success": true,
    "message": "SMTP configuration saved successfully"
  }
  ```

- **त्रुटि प्रतिक्रियाएं**:
  - `400`: आवश्यक फ़ील्ड गायब हैं या अमान्य पोर्ट संख्या है
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `500`: SMTP कॉन्फ़िगरेशन को सहेजने में विफल
- **नोट्स**:
  - सभी फ़ील्ड (होस्ट, पोर्ट, उपयोगकर्ता नाम, पासवर्ड, mailto) आवश्यक हैं
  - पोर्ट 1 और 65535 के बीच की एक मान्य संख्या होनी चाहिए
  - सुरक्षित फ़ील्ड बूलियन है (SSL/TLS के लिए true)
  - पासवर्ड को पासवर्ड एंडपॉइंट के माध्यम से अलग से प्रबंधित किया जाता है

## ईमेल कॉन्फ़िगरेशन हटाएं - `/api/configuration/email` {/* #delete-email-configuration---apiconfigurationemail */}
- **Endpoint**: `/api/configuration/email`
- **Method**: DELETE
- **Description**: SMTP ईमेल सूचना कॉन्फ़िगरेशन को हटाता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Response**:

  ```json
  {
    "success": true,
    "message": "SMTP configuration deleted successfully"
  }
  ```

- **त्रुटि प्रतिक्रियाएं**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `404`: हटाने के लिए कोई SMTP कॉन्फ़िगरेशन नहीं मिला
  - `500`: SMTP कॉन्फ़िगरेशन को हटाने में विफल
- **नोट्स**:
  - यह ऑपरेशन स्थायी रूप से SMTP कॉन्फ़िगरेशन को हटा देता है
  - यदि हटाने के लिए कोई कॉन्फ़िगरेशन मौजूद नहीं है, तो 404 लौटाता है
  - जब दैनिक सारांश मोड सक्षम होता है, तो 400 लौटाता है, क्योंकि उस मोड के लिए SMTP की आवश्यकता होती है

## ईमेल पासवर्ड अपडेट करें - `/api/configuration/email/password` {/* #update-email-password---apiconfigurationemailpassword */}
- **Endpoint**: `/api/configuration/email/password`
- **Method**: PATCH
- **विवरण**: SMTP प्रमाणीकरण के लिए ईमेल पासवर्ड अपडेट करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "password": "new-password",
    "config": {
      "host": "smtp.example.com",
      "port": 465,
      "secure": true,
      "username": "user@example.com",
      "mailto": "admin@example.com"
    }
  }
  ```

- **Response**:

  ```json
  {
    "message": "Email password updated successfully"
  }
  ```

- **त्रुटि प्रतिक्रियाएं**:
  - `400`: पासवर्ड एक स्ट्रिंग होनी चाहिए या आवश्यक कॉन्फ़िगरेशन फ़ील्ड गायब हैं
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `500`: ईमेल पासवर्ड अपडेट करने में विफल
- **नोट्स**:
  - पासवर्ड को साफ़ करें करने के लिए पासवर्ड एक खाली स्ट्रिंग हो सकता है
  - यदि कोई SMTP कॉन्फ़िगरेशन मौजूद नहीं है, तो यह प्रदान किए गए कॉन्फ़िगरेशन से एक न्यूनतम कॉन्फ़िगरेशन बनाता है
  - जब कोई मौजूदा SMTP कॉन्फ़िगरेशन मौजूद न हो, तो कॉन्फ़िगरेशन पैरामीटर आवश्यक है
  - पासवर्ड को एन्क्रिप्शन का उपयोग करके सुरक्षित रूप से संग्रहीत किया जाता है

## ईमेल पासवर्ड CSRF टोकन प्राप्त करें - `/api/configuration/email/password` {/* #get-email-password-csrf-token---apiconfigurationemailpassword */}
- **Endpoint**: `/api/configuration/email/password`
- **Method**: GET
- **Description**: ईमेल पासवर्ड ऑपरेशन्स के लिए एक CSRF टोकन पुनर्प्राप्त करता है।
- **Authentication**: वैध सत्र की आवश्यकता है
- **Response**:

  ```json
  {
    "csrfToken": "csrf-token-string"
  }
  ```

- **Error Responses**:
  - `401`: अमान्य या समाप्त सत्र
  - `500`: CSRF टोकन उत्पन्न करने में विफल
- **Notes**:
  - पासवर्ड अपडेट ऑपरेशनों के साथ उपयोग के लिए CSRF टोकन लौटाता है
  - टोकन उत्पन्न करने के लिए सत्र वैध होना चाहिए

## यूनिफाइड कॉन्फ़िगरेशन प्राप्त करें - `/api/configuration/unified` {/* #get-unified-configuration---apiconfigurationunified */}
- **एंडपॉइंट**: `/api/configuration/unified`
- **विधि**: GET
- **विवरण**: एक यूनिफाइड कॉन्फ़िगरेशन ऑब्जेक्ट प्राप्त करता है जिसमें क्रॉन सेटिंग्स, नोटिफिकेशन फ्रीक्वेंसी और बैकअप वाले सर्वर सहित सभी कॉन्फ़िगरेशन डेटा होता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Response**:

  ```json
  {
    "ntfy": {
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": ""
    },
    "templates": {
      "language": "en-GB",
      "success": {
        "title": "✅ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date} in {duration}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, success"
      },
      "warning": {
        "title": "⚠️ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date}.",
        "priority": "high",
        "tags": "duplicati, duplistatus, warning, error"
      },
      "overdueBackup": {
        "title": "🕑 Overdue - {backup_name} @ {server_name}",
        "message": "The backup {backup_name} is overdue on {server_name}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, overdue"
      },
      "dailySummary": {
        "email": {
          "title": "Daily Backup Summary — {summary_date} — ✅ {success_count} Success, ⚠️ {warning_count} Warning, 🕑 {overdue_count} Overdue, 🛑 {error_count} Error, ❌ {fatal_count} Fatal",
          "message": "## Daily backup summary"
        }
      }
    },
    "email": {
      "host": "smtp.example.com",
      "port": 465,
      "connectionType": "ssl",
      "username": "user@example.com",
      "mailto": "admin@example.com",
      "senderName": "duplistatus",
      "fromAddress": "user@example.com",
      "requireAuth": true,
      "hasPassword": true
    },
    "overdue_tolerance": "2h",
    "backup_settings": {
      "server1:backup1": {
        "notificationEvent": "all",
        "expectedInterval": 24,
        "overdueBackupCheckEnabled": true,
        "intervalUnit": "hours",
        "expectedBackupDate": "2025-02-07T00:00:00.000Z",
        "lastBackupDate": "2025-02-06T00:00:00.000Z"
      }
    },
    "serverAddresses": [
      {
        "id": "server1",
        "name": "Server 1",
        "server_url": "http://localhost:8200"
      }
    ],
    "cronConfig": {
      "cronExpression": "*/10 * * * *",
      "enabled": true
    },
    "notificationFrequency": "every_day",
    "serversWithBackups": [
      {
        "id": "server1",
        "name": "Server 1",
        "backupName": "backup1",
        "server_url": "http://localhost:8200",
        "alias": "My Server",
        "note": "Primary backup server",
        "hasPassword": true,
        "expectedBackupDate": "2025-02-07T00:00:00.000Z",
        "lastBackupDate": "2025-02-06T00:00:00.000Z"
      }
    ]
  }
  ```

- **त्रुटि प्रतिक्रियाएं**:
  - `500`: एकीकृत कॉन्फ़िगरेशन लाने में सर्वर त्रुटि
- **नोट्स**:
  - एक ही प्रतिक्रिया में सभी कॉन्फ़िगरेशन डेटा लौटाता है
  - इसमें क्रॉन सेटिंग्स, अधिसूचना आवृत्ति, और बैकअप वाले सर्वर शामिल हैं
  - ईमेल कॉन्फ़िगरेशन में `hasPassword` फ़ील्ड शामिल है लेकिन वास्तविक पासवर्ड नहीं
  - बेहतर प्रदर्शन के लिए सभी डेटा को समानांतर में लाता है

## NTFY कॉन्फ़िगरेशन प्राप्त करें - `/api/configuration/ntfy` {/* #get-ntfy-configuration---apiconfigurationntfy */}
- **Endpoint**: `/api/configuration/ntfy`
- **Method**: GET
- **Description**: वर्तमान NTFY कॉन्फ़िगरेशन सेटिंग्स को पुनः प्राप्त करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Response**:

  ```json
  {
    "ntfy": {
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

- **त्रुटि प्रतिक्रियाएं**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `500`: NTFY कॉन्फ़िगरेशन प्राप्त करने में विफल
- **नोट्स**:
  - वर्तमान NTFY कॉन्फ़िगरेशन सेटिंग्स लौटाता है
  - नोटिफिकेशन सिस्टम प्रबंधन के लिए उपयोग किया जाता है
  - कॉन्फ़िगरेशन डेटा तक पहुँचने के लिए प्रमाणीकरण की आवश्यकता होती है

## सूचना कॉन्फ़िगरेशन प्राप्त करें - `/api/configuration/notifications` {/* #get-notification-configuration---apiconfigurationnotifications */}
- **Endpoint**: `/api/configuration/notifications`
- **Method**: GET
- **Description**: वर्तमान सूचना आवृत्ति कॉन्फ़िगरेशन को पुनः प्राप्त करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Response**:

  ```json
  {
    "value": "every_day"
  }
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `500`: कॉन्फ़िगरेशन लाने में विफल
- **Notes**:
  - वर्तमान सूचना आवृत्ति कॉन्फ़िगरेशन को पुनः प्राप्त करता है
  - अतिदेय बैकअप सूचना प्रबंधन के लिए उपयोग किया जाता है
  - इनमें से एक लौटाता है: `"onetime"`, `"every_day"`, `"every_week"`, `"every_month"`

## सूचना कॉन्फ़िगरेशन अपडेट करें - `/api/configuration/notifications` {/* #update-notification-configuration---apiconfigurationnotifications */}
- **Endpoint**: `/api/configuration/notifications`
- **Method**: POST
- **Description**: सूचना कॉन्फ़िगरेशन (NTFY सेटिंग्स या सूचना आवृत्ति) को अपडेट करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:
  NTFY कॉन्फ़िगरेशन के लिए:

  ```json
  {
    "ntfy": {
      "enabled": true,
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

सूचना आवृत्ति के लिए:

  ```json
  {
    "value": "every_week"
  }
  ```

- **Response**:
  NTFY कॉन्फ़िगरेशन के लिए:

  ```json
  {
    "message": "Notification config updated successfully",
    "ntfy": {
      "enabled": true,
      "url": "https://ntfy.sh",
      "topic": "duplistatus-notifications",
      "accessToken": "optional-access-token"
    }
  }
  ```

सूचना आवृत्ति के लिए:

  ```json
  {
    "value": "every_week"
  }
  ```

- **Available Values**: `"onetime"`, `"every_day"`, `"every_week"`, `"every_month"`
- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `400`: NTFY कॉन्फ़िगरेशन आवश्यक है या अमान्य मान है
  - `500`: सूचना कॉन्फ़िगरेशन अपडेट करने में सर्वर त्रुटि
- **Notes**:
  - NTFY कॉन्फ़िगरेशन और सूचना आवृत्ति अपडेट दोनों का समर्थन करता है
  - ntfy फ़ील्ड प्रदान किए जाने पर केवल NTFY कॉन्फ़िगरेशन को अपडेट करता है
  - value फ़ील्ड प्रदान किए जाने पर सूचना आवृत्ति को अपडेट करता है
  - यदि कोई प्रदान नहीं किया गया है तो डिफ़ॉल्ट विषय उत्पन्न करता है
  - मौजूदा कॉन्फ़िगरेशन सेटिंग्स को सुरक्षित रखता है
  - अलग उपयोगकर्ता नाम/पासवर्ड फ़ील्ड के बजाय `accessToken` फ़ील्ड का उपयोग करता है
  - अनुमत विकल्पों के विरुद्ध सूचना आवृत्ति मान को मान्य करता है
  - प्रभावित करता है कि अतिदेय सूचनाएं कितनी बार भेजी जाती हैं

## बैकअप सेटिंग्स अपडेट करें - `/api/configuration/backup-settings` {/* #update-backup-settings---apiconfigurationbackup-settings */}
- **Endpoint**: `/api/configuration/backup-settings`
- **Method**: POST
- **Description**: विशिष्ट सर्वर/बैकअप के लिए बैकअप सूचना सेटिंग्स को अपडेट करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "backupSettings": {
      "Server Name:Backup Name": {
        "notificationEvent": "all",
        "expectedInterval": 24,
        "overdueBackupCheckEnabled": true,
        "intervalUnit": "hours"
      }
    }
  }
  ```

- **Response**:

  ```json
  {
    "message": "Backup settings updated successfully"
  }
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `400`: backupSettings आवश्यक है
  - `500`: बैकअप सेटिंग्स अपडेट करने में सर्वर त्रुटि
- **Notes**:
  - विशिष्ट सर्वर/बैकअप के लिए बैकअप सूचना सेटिंग्स को अपडेट करता है
  - अक्षम बैकअप के लिए अतिदेय बैकअप सूचनाओं को हटाता है
  - टाइमआउट सेटिंग्स बदलने पर सूचनाओं को साफ़ करता है

## सूचना टेम्पलेट्स अपडेट करें - `/api/configuration/templates` {/* #update-notification-templates---apiconfigurationtemplates */}
- **Endpoint**: `/api/configuration/templates`
- **Method**: POST
- **Description**: सूचना टेम्पलेट्स को अपडेट करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "templates": {
      "success": {
        "title": "✅ {status} - {backup_name} @ {server_name}",
        "message": "Backup {backup_name} on {server_name} completed with status '{status}' at {backup_date} in {duration}.",
        "priority": "default",
        "tags": "duplicati, duplistatus, success"
      }
    }
  }
  ```

- **Response**:

  ```json
  {
    "message": "Notification templates updated successfully"
  }
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `400`: templates आवश्यक हैं
  - `500`: सूचना टेम्पलेट्स अपडेट करने में सर्वर त्रुटि
- **Notes**:
  - विभिन्न बैकअप स्थितियों के लिए सूचना टेम्पलेट्स को अपडेट करता है
  - मौजूदा कॉन्फ़िगरेशन सेटिंग्स को सुरक्षित रखता है
  - टेम्पलेट्स Markdown ईमेल बॉडी और `{placeholder}` प्रतिस्थापन का समर्थन करते हैं
  - एक `dailySummary` ईमेल टेम्पलेट (विषय और Markdown बॉडी) आवश्यक है

## दैनिक सारांश - `/api/configuration/daily-summary` {/* #daily-summary---apiconfigurationdaily-summary */}
- **Endpoint**: `/api/configuration/daily-summary`
- **Method**: GET, POST
- **Description**: दैनिक सारांश मोड को पढ़ता या अपडेट करता है। GET सैनिटाइज़्ड सेटिंग्स, डिस्पैचर स्वास्थ्य, अगली घटना, और ईमेल डिलीवरी स्थिति लौटाता है। POST `enabled`, `utcTime` (`HH:mm` UTC), `timeZone` (अंतिम सेव से ब्राउज़र IANA टाइमज़ोन), वैकल्पिक `publicUrl`, और वैकल्पिक `smtpRecipient` (खाली होने पर ईमेल सेटिंग्स SMTP प्राप्तकर्ता का उपयोग करता है; अल्पविराम से अलग की गई सूची उस प्राप्तकर्ता को बदल देती है और प्रत्येक पता समान सारांश प्राप्त करता है) को सहेजता है। सक्षम करने के लिए वैध SMTP की आवश्यकता होती है। `utcTime` को बदलने से `daily-summary-dispatch`, `minute hour * * *` UTC पर अपडेट हो जाता है और क्रॉन सेवा पुनः लोड हो जाती है। शेड्यूल बदलने से अगली **भविष्य** की घटना सेट हो जाती है।
- **Authentication**: GET के लिए वैध सत्र और CSRF टोकन की आवश्यकता होती है। POST के लिए व्यवस्थापक सत्र और CSRF टोकन की आवश्यकता होती है।
- **Error Responses**:
  - `400`: अमान्य समय/टाइमज़ोन, अमान्य सार्वजनिक URL, अमान्य SMTP प्राप्तकर्ता, या अनुपस्थित SMTP
  - `401`: अनधिकृत
  - `500`: दैनिक सारांश को पढ़ने या अपडेट करने में विफल

## दैनिक सारांश भेजें - `/api/configuration/daily-summary/send` {/* #send-daily-summary---apiconfigurationdaily-summarysend */}
- **Endpoint**: `/api/configuration/daily-summary/send`
- **Method**: POST
- **Description**: तुरंत एक अतिरिक्त वर्तमान-स्थिति स्नैपशॉट भेजता है। यह अगले निर्धारित अवसर का उपयोग नहीं करता है। संग्रहीत SMTP का उपयोग करता है। सेट होने पर `daily_summary.smtpRecipient` पर भेजता है (अल्पविराम से अलग की गई सूची ईमेल सेटिंग्स प्राप्तकर्ता की जगह लेती है; प्रत्येक पते को समान सारांश प्राप्त होता है), अन्यथा ईमेल सेटिंग्स प्राप्तकर्ता को भेजता है। अनुरोध में प्राप्तकर्ता पते स्वीकार नहीं करता है। ऑडिट लॉग (सिस्टम) में `daily_summary_sent` रिकॉर्ड करता है।
- **Authentication**: एडमिन सत्र और CSRF टोकन की आवश्यकता है

## दैनिक सारांश पुनः प्रयास करें - `/api/configuration/daily-summary/retry` {/* #retry-daily-summary---apiconfigurationdaily-summaryretry */}
- **Endpoint**: `/api/configuration/daily-summary/retry`
- **Method**: POST
- **Description**: पर्सिस्टेड पेलोड से विफल चैनल्स का पुनः प्रयास करता है। वैकल्पिक बॉडी `{ "occurrenceKey": "..." }`; अन्यथा नवीनतम विफल ईमेल डिलीवरी का पुनः प्रयास करता है।
- **Authentication**: एडमिन सत्र और CSRF टोकन की आवश्यकता है

## समूह सारांश - `/api/configuration/daily-summary/group-reports` {/* #group-summaries---apiconfigurationdaily-summarygroup-reports */}
- **Endpoint**: `/api/configuration/daily-summary/group-reports`
- **Method**: GET, POST
- **Description**: प्रति सर्वर समूह एक दैनिक सारांश रिपोर्ट सूचीबद्ध या बनाता है। POST बॉडी `{ "groupId", "enabled", "recipients" }` है। `recipients` ईमेल पतों की एक अल्पविराम, अर्धविराम, या नई लाइन से अलग की गई सूची है। प्रत्येक पते को मान्य किया जाता है। रिपोर्ट पूर्ण सारांश के UTC भेजने के समय का उपयोग करती है, केवल उस समूह की जॉब्स को शामिल करती है, और पूर्ण सारांश बंद होने पर भी चल सकती है। यह प्रति-जॉब ईमेल को रोकती नहीं है।
- **Authentication**: एक एडमिन सत्र और CSRF टोकन की आवश्यकता है
- **Related routes**:
  - `PATCH` और `DELETE` `/api/configuration/daily-summary/group-reports/:id` प्राप्तकर्ताओं और सक्षम ध्वज को अपडेट करते हैं, या रिपोर्ट को रिटायर करते हैं
  - `POST` `.../:id/preview` बिना भेजे वर्तमान समूह स्कोप को रेंडर करता है
  - `POST` `.../:id/send` प्रत्येक सहेजे गए प्राप्तकर्ता को एक कॉपी भेजता है
  - `POST` `.../:id/retry` उन प्राप्तकर्ताओं को संग्रहीत पेलोड फिर से भेजता है जिन्हें नहीं भेजा गया था। बदली हुई समूह सदस्यता, बदली हुई प्राप्तकर्ता सूची, या अक्षम या हटाई गई रिपोर्ट उस पुनः प्रयास को रोकती है

## दैनिक सारांश का पूर्वावलोकन करें - `/api/configuration/daily-summary/preview` {/* #preview-daily-summary---apiconfigurationdaily-summarypreview */}
- **Endpoint**: `/api/configuration/daily-summary/preview`
- **Method**: POST
- **Description**: बिना भेजे और डिलीवरी-लेजर पंक्तियों को लिखे बिना वर्तमान स्नैपशॉट को रेंडर करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है

## अतिदेय सहनशीलता प्राप्त करें - `/api/configuration/overdue-tolerance` {/* #get-overdue-tolerance---apiconfigurationoverdue-tolerance */}
- **Endpoint**: `/api/configuration/overdue-tolerance`
- **Method**: GET
- **Description**: वर्तमान अतिदेय सहनशीलता सेटिंग को पुनः प्राप्त करता है।
- **Response**:

  ```json
  {
    "overdue_tolerance": "2h"
  }
  ```

- **Error Responses**:
  - `500`: अतिदेय सहनशीलता प्राप्त करने में विफल
- **Notes**:
  - वर्तमान अतिदेय सहनशीलता सेटिंग लौटाता है
  - वर्तमान कॉन्फ़िगरेशन प्रदर्शित करने के लिए उपयोग किया जाता है

## अतिदेय सहनशीलता अपडेट करें - `/api/configuration/overdue-tolerance` {/* #update-overdue-tolerance---apiconfigurationoverdue-tolerance */}
- **Endpoint**: `/api/configuration/overdue-tolerance`
- **Method**: POST
- **Description**: अतिदेय सहनशीलता सेटिंग को अपडेट करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "overdue_tolerance": "2h"
  }
  ```

- **Response**:

  ```json
  {
    "message": "Overdue tolerance updated successfully"
  }
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `400`: overdue_tolerance आवश्यक है
  - `500`: अतिदेय सहनशीलता अपडेट करने में सर्वर त्रुटि
- **Notes**:
  - अतिदेय सहनशीलता सेटिंग को अपडेट करता है (`"1h"`, `"2h"`, आदि जैसे स्ट्रिंग प्रारूप को स्वीकार करता है; नए इंस्टॉलेशन के लिए डिफ़ॉल्ट `2h` है)
  - प्रभावित करता है कि बैकअप को कब अतिदेय माना जाता है
  - अतिदेय बैकअप चेकर द्वारा उपयोग किया जाता है

## बाहरी API सुरक्षा - `/api/configuration/external-api-security` {/* #external-api-security---apiconfigurationexternal-api-security */}
- **Endpoint**: `/api/configuration/external-api-security`
- **Methods**: GET, PATCH
- **Description**: यह पढ़ता या अपडेट करता है कि क्या बाहरी APIs को एक कुंजी की आवश्यकता है, साथ ही `/api/upload` आकार और दर सीमाएं।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
- **PATCH body**:

  ```json
  {
    "requireApiKey": false,
    "uploadLimits": {
      "enabled": true,
      "maxBytes": 5242880,
      "perMinute": 20,
      "perHour": 200
    }
  }
  ```

## IP अनुमति सूची - `/api/configuration/ip-allowlist` {/* #ip-allowlist---apiconfigurationip-allowlist */}
- **Endpoint**: `/api/configuration/ip-allowlist`
- **Methods**: GET, PATCH
- **Description**: विश्वसनीय प्रॉक्सी और एडमिन / बाहरी-API CIDR अनुमति सूचियों को पढ़ता या अपडेट करता है। एडमिन सूची को सक्षम करना विफल हो जाता है जब तक कि वर्तमान क्लाइंट IP पहले से सूचीबद्ध न हो (लूपबैक छूट प्राप्त है)।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
