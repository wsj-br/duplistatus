# प्रशासन {/* #administration */}

## बैकअप एकत्र करें - `/api/backups/collect` {/* #collect-backups---apibackupscollect */}
- **Endpoint**: `/api/backups/collect`
- **Method**: POST
- **Description**: duplicati सर्वर से सीधे उसके API के माध्यम से बैकअप डेटा एकत्र करता है। यह एंडपॉइंट स्वचालित रूप से सर्वोत्तम कनेक्शन प्रोटोकॉल (SSL सत्यापन के साथ HTTPS, स्व-हस्ताक्षरित प्रमाणपत्रों के साथ HTTPS, या फ़ॉलबैक के रूप में HTTP) का पता लगाता है और बैकअप जानकारी प्राप्त करने तथा उसे स्थानीय डेटाबेस में संसाधित करने के लिए duplicati सर्वर से कनेक्ट करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "downloadJson": false
  }
  ```

- **Response**:

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "serverAlias": "My Server",
    "stats": {
      "processed": 5,
      "skipped": 2,
      "errors": 0
    },
    "backupSettings": {
      "added": 2,
      "total": 7
    }
  }
  ```

- **Error Responses**:
  - `400`: अमान्य अनुरोध पैरामीटर या कनेक्शन विफल
  - `500`: बैकअप संग्रह के दौरान सर्वर त्रुटि
- **Notes**: 
  - एंडपॉइंट स्वचालित रूप से इष्टतम कनेक्शन प्रोटोकॉल (HTTPS → स्व-हस्ताक्षरित के साथ HTTPS → HTTP) का पता लगाता है
  - प्रोटोकॉल पहचान के प्रयास सुरक्षा प्राथमिकता के क्रम में किए जाते हैं
  - कनेक्शन टाइमआउट को पर्यावरण चर के माध्यम से कॉन्फ़िगर किया जा सकता है
  - डिबगिंग के लिए डेवलपमेंट मोड में डेटा एकत्र करने वाले लॉग
  - सभी सर्वर और बैकअप के लिए बैकअप सेटिंग्स पूर्ण होना सुनिश्चित करता है
  - यदि निर्दिष्ट नहीं है तो डिफ़ॉल्ट पोर्ट 8200 का उपयोग करता है
  - पता लगाया गया प्रोटोकॉल और सर्वर URL स्वचालित रूप से डेटाबेस में संग्रहीत हो जाते हैं
  - `serverAlias` डेटाबेस से प्राप्त किया जाता है और यदि कोई उपनाम सेट नहीं है तो यह खाली हो सकता है
  - फ्रंटएंड को प्रदर्शन उद्देश्यों के लिए `serverAlias || serverName` का उपयोग करना चाहिए
  - JSON डाउनलोड और प्रत्यक्ष API संग्रह विधियों दोनों का समर्थन करता है

## बैकअप साफ़ करें - `/api/backups/cleanup` {/* #cleanup-backups---apibackupscleanup */}
- **Endpoint**: `/api/backups/cleanup`
- **Method**: POST
- **Description**: प्रतिधारण अवधि के आधार पर पुराने बैकअप डेटा को हटाता है। यह एंडपॉइंट हाल के और महत्वपूर्ण डेटा को सुरक्षित रखते हुए पुराने बैकअप रिकॉर्ड को हटाकर डेटाबेस के आकार को प्रबंधित करने में मदद करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "retentionPeriod": "6 months"
  }
  ```

- **Retention Periods**: `"6 months"`, `"1 year"`, `"2 years"`, `"Delete all data"`
- **Response**:

  ```json
  {
    "message": "Successfully deleted 15 old backups",
    "status": 200
  }
  ```

"Delete all data" विकल्प के लिए:

  ```json
  {
    "message": "Successfully deleted all 15 backups and 3 servers, and cleared configuration settings",
    "status": 200
  }
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `400`: अमान्य प्रतिधारण अवधि निर्दिष्ट की गई
  - `500`: सफाई ऑपरेशन के दौरान विस्तृत त्रुटि जानकारी के साथ सर्वर त्रुटि
- **Notes**: 
  - सफाई ऑपरेशन अपरिवर्तनीय है
  - बैकअप डेटा डेटाबेस से स्थायी रूप से हटा दिया जाता है
  - मशीन रिकॉर्ड सुरक्षित रखे जाते हैं, भले ही सभी बैकअप हटा दिए जाएं
  - जब "Delete all data" चुना जाता है, तो सभी मशीनें और बैकअप हटा दिए जाते हैं और कॉन्फ़िगरेशन साफ़ हो जाता है
  - उन्नत त्रुटि रिपोर्टिंग में डेवलपमेंट मोड में विवरण और स्टैक ट्रेस शामिल हैं
  - समय-आधारित प्रतिधारण और पूर्ण डेटा विलोपन दोनों का समर्थन करता है

## बैकअप जॉब हटाएं - `/api/backups/delete-job` {/* #delete-backup-job---apibackupsdelete-job */}
- **Endpoint**: `/api/backups/delete-job`
- **Method**: DELETE
- **Description**: एक विशिष्ट सर्वर-बैकअप संयोजन के लिए सभी बैकअप रिकॉर्ड हटाता है। यह एंडपॉइंट केवल डेवलपमेंट मोड में उपलब्ध है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "serverId": "server-id",
    "backupName": "Backup Name"
  }
  ```

- **Response**:

  ```json
  {
    "message": "Successfully deleted 5 backup record(s) for \"Files\" from server \"My Server\"",
    "status": 200,
    "deletedCount": 5,
    "serverName": "My Server",
    "backupName": "Files"
  }
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: बैकअप जॉब विलोपन केवल डेवलपमेंट मोड में उपलब्ध है
  - `400`: सर्वर ID और बैकअप का नाम आवश्यक है
  - `404`: हटाने के लिए कोई बैकअप नहीं मिला
  - `500`: विलोपन के दौरान विस्तृत त्रुटि जानकारी के साथ सर्वर त्रुटि
- **Notes**: 
  - यह ऑपरेशन केवल डेवलपमेंट मोड में उपलब्ध है
  - यह ऑपरेशन अपरिवर्तनीय है
  - निर्दिष्ट सर्वर-बैकअप संयोजन के लिए सभी बैकअप रिकॉर्ड स्थायी रूप से हटा दिए जाएंगे
  - हटाए गए बैकअप की संख्या और सर्वर जानकारी लौटाता है
  - यदि उपलब्ध हो तो प्रदर्शन के लिए सर्वर उपनाम का उपयोग करता है, अन्यथा सर्वर का नाम उपयोग करता है

## बैकअप शेड्यूल सिंक करें - `/api/backups/sync-schedule` {/* #sync-backup-schedules---apibackupssync-schedule */}
- **Endpoint**: `/api/backups/sync-schedule`
- **Method**: POST
- **Description**: duplicati सर्वर से बैकअप शेड्यूल जानकारी को सिंक्रनाइज़ करता है। यह एंडपॉइंट सर्वर से कनेक्ट होता है, सभी बैकअप के लिए शेड्यूल जानकारी प्राप्त करता है, और शेड्यूल विवरण के साथ स्थानीय बैकअप सेटिंग्स को अपडेट करता है जिसमें दोहराव अंतराल, अनुमत सप्ताह के दिन और शेड्यूल समय शामिल हैं।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "serverId": "optional-server-id"
  }
  ```

या केवल serverId के साथ (संग्रहीत पासवर्ड का उपयोग करता है):

  ```json
  {
    "serverId": "server-id"
  }
  ```

या serverId और अपडेट किए गए क्रेडेंशियल्स के साथ:

  ```json
  {
    "serverId": "server-id",
    "hostname": "new-hostname.local",
    "port": 8200,
    "password": "new-password"
  }
  ```

- **Response**:

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "stats": {
      "processed": 5,
      "errors": 0
    }
  }
  ```

त्रुटियों के साथ:

  ```json
  {
    "success": true,
    "serverName": "Server Name",
    "stats": {
      "processed": 3,
      "errors": 2
    },
    "errors": [
      "Backup Name 1: Error message",
      "Backup Name 2: Error message"
    ]
  }
  ```

- **Error Responses**:
  - `400`: अमान्य अनुरोध पैरामीटर, serverId प्रदान न किए जाने पर होस्टनाम/पासवर्ड गायब होना, या कनेक्शन विफल
  - `404`: सर्वर नहीं मिला (जब serverId प्रदान किया गया हो) या सर्वर के लिए कोई पासवर्ड संग्रहीत नहीं है
  - `500`: शेड्यूल सिंक्रोनाइज़ेशन के दौरान सर्वर त्रुटि
- **Notes**: 
  - एंडपॉइंट स्वचालित रूप से इष्टतम कनेक्शन प्रोटोकॉल का पता लगाता है (HTTPS → HTTPS स्व-हस्ताक्षरित के साथ → HTTP)
  - संग्रहीत सर्वर क्रेडेंशियल्स का उपयोग करने के लिए केवल serverId के साथ कॉल किया जा सकता है
  - सर्वर कनेक्शन विवरण अपडेट करने के लिए serverId और नए क्रेडेंशियल्स के साथ कॉल किया जा सकता है
  - नए सर्वर के लिए बिना serverId के होस्टनाम/पोर्ट/पासवर्ड के साथ कॉल किया जा सकता है
  - बैकअप सेटिंग्स को शेड्यूल जानकारी के साथ अपडेट करता है जिसमें शामिल हैं:
    - `expectedInterval`: दोहराव अंतराल (उदाहरण के लिए, "Daily", "Weekly", "Monthly")
    - `allowedWeekDays`: अनुमत सप्ताह के दिनों की सरणी (0=Sunday, 1=Monday, आदि)
    - `time`: बैकअप के लिए निर्धारित समय
  - सर्वर पर पाए गए सभी बैकअप को प्रोसेस करता है
  - प्रोसेस किए गए बैकअप और सामने आई किसी भी त्रुटि पर सांख्यिकी लौटाता है
  - सफल और विफल सिंक ऑपरेशनों के लिए ऑडिट इवेंट लॉग करता है
  - यदि निर्दिष्ट न हो तो डिफ़ॉल्ट पोर्ट 8200 का उपयोग करता है

## सर्वर सेट अप करें - `/api/servers/setup` {/* #set-up-server---apiserverssetup */}
- **Endpoint**: `/api/servers/setup`
- **Method**: POST
- **विवरण**: एक duplicati सर्वर से कनेक्ट करता है, HTTP रिपोर्टिंग सेटिंग्स लागू करता है जिनकी duplistatus को आवश्यकता होती है, और स्थानीय डेटाबेस में सर्वर को रजिस्टर या अपडेट करता है।
- **Authentication**: एक एडमिनिस्ट्रेटर सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "hostname": "duplicati-server.local",
    "port": 8200,
    "password": "your-password",
    "duplistatusUrl": "http://duplistatus.local:9666/api/upload",
    "maxLogLines": 500
  }
  ```

किसी मौजूदा सर्वर को अपडेट करने के लिए, `serverId` भेजें और संग्रहीत duplicati पासवर्ड का पुन: उपयोग करने के लिए `password` को छोड़ दें।
- **Response**:

  ```json
  {
    "success": true,
    "serverId": "duplicati-machine-id",
    "serverName": "Server Name",
    "serverAlias": "",
    "serverUrl": "http://duplicati-server.local:8200",
    "requireApiKey": false,
    "appliedSettings": {
      "--send-http-json-urls": "http://duplistatus.local:9666/api/upload",
      "--send-http-log-level": "Information",
      "--send-http-max-log-lines": "500",
      "--allow-paths-in-log-messages": "true"
    }
  }
  ```

- **Error Responses**:
  - `400`: अमान्य अनुरोध पैरामीटर या पासवर्ड गायब है
  - `401`: प्रमाणीकरण आवश्यक है या duplicati लॉगिन विफल
  - `403`: व्यवस्थापक पहुँच आवश्यक है
  - `404`: सर्वर नहीं मिला
  - `500`: कनेक्शन, सेटिंग्स अपडेट, या सत्यापन विफल
- **Notes**:
  - duplicati 2.0.9.106 और बाद के संस्करण `--send-http-json-urls` प्राप्त करते हैं। पुराने संस्करण `--send-http-url` और `--send-http-result-output-format=Json` प्राप्त करते हैं।
  - `--send-http-log-level=Information` हमेशा लागू किया जाता है। `--allow-paths-in-log-messages=true` को duplicati 2.4.1.0 और बाद के संस्करणों पर लागू किया जाता है।
  - duplistatus URL में क्वेरी-स्ट्रिंग API कुंजियाँ ऑडिट लॉग में रेडैक्ट (redacted) कर दी जाती हैं।
  - UI सेटअप के बाद `/api/backups/collect` के साथ बैकअप लॉग एकत्र करें कर सकता है।

## Test Server Connection - `/api/servers/test-connection` {/* #test-server-connection---apiserverstest-connection */}
- **Endpoint**: `/api/servers/test-connection`
- **Method**: POST
- **Description**: यह सत्यापित करने के लिए कि यह सुलभ है, duplicati सर्वर से कनेक्शन का परीक्षण करता है।
- **Request Body**:

  ```json
  {
    "server_url": "http://localhost:8200"
  }
  ```

- **Response**:

  ```json
  {
    "success": true,
    "message": "Connection successful"
  }
  ```

- **Error Responses**:
  - `400`: अमान्य URL प्रारूप या सर्वर URL गायब है
  - `500`: कनेक्शन परीक्षण के दौरान सर्वर त्रुटि
- **Notes**: 
  - एंडपॉइंट URL प्रारूप को मान्य करता है और कनेक्टिविटी का परीक्षण करता है
  - यदि सर्वर 401 स्थिति के साथ प्रतिक्रिया करता है तो सफलता लौटाता है (क्रेडेंशियल्स के बिना लॉगिन एंडपॉइंट के लिए अपेक्षित)
  - duplicati सर्वर के लॉगिन एंडपॉइंट से कनेक्शन का परीक्षण करता है
  - HTTP और HTTPS दोनों प्रोटोकॉल का समर्थन करता है
  - कनेक्शन परीक्षण के लिए टाइमआउट कॉन्फ़िगरेशन का उपयोग करता है

## Get Server URL - `/api/servers/:serverId/server-url` {/* #get-server-url---apiserversserveridserver-url */}
- **Endpoint**: `/api/servers/:serverId/server-url`
- **Method**: GET
- **Description**: किसी विशिष्ट सर्वर के लिए सर्वर URL प्राप्त करता है।
- **Parameters**:
  - `serverId`: सर्वर पहचानकर्ता

- **Response**:

  ```json
  {
    "serverId": "server-id",
    "server_url": "http://localhost:8200"
  }
  ```

- **Error Responses**:
  - `404`: सर्वर नहीं मिला
  - `500`: सर्वर त्रुटि
- **Notes**:
  - विशिष्ट सर्वर के लिए सर्वर URL लौटाता है
  - सर्वर कनेक्शन प्रबंधन के लिए उपयोग किया जाता है
  - यदि कोई सर्वर URL सेट नहीं है तो खाली स्ट्रिंग लौटाता है

## Update Server URL - `/api/servers/:serverId/server-url` {/* #update-server-url---apiserversserveridserver-url */}
- **Endpoint**: `/api/servers/:serverId/server-url`
- **Method**: PATCH
- **Description**: किसी विशिष्ट सर्वर के लिए सर्वर URL अपडेट करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Parameters**:
  - `serverId`: सर्वर पहचानकर्ता
- **Request Body**:

  ```json
  {
    "server_url": "http://localhost:8200"
  }
  ```

- **Response**:

  ```json
  {
    "message": "Server URL updated successfully",
    "serverId": "server-id",
    "serverName": "Server Name",
    "server_url": "http://localhost:8200"
  }
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `400`: अमान्य URL प्रारूप
  - `404`: सर्वर नहीं मिला
  - `500`: अपडेट के दौरान सर्वर त्रुटि
- **Notes**: 
  - एंडपॉइंट अपडेट करने से पहले URL प्रारूप को मान्य करता है
  - खाली या null सर्वर URL की अनुमति है
  - HTTP और HTTPS दोनों प्रोटोकॉल का समर्थन करता है
  - अपडेट की गई सर्वर जानकारी लौटाता है

## Get Server Password - `/api/servers/:serverId/password` {/* #get-server-password---apiserversserveridpassword */}
- **Endpoint**: `/api/servers/:serverId/password`
- **Method**: GET
- **Description**: सर्वर पासवर्ड ऑपरेशनों के लिए CSRF टोकन प्राप्त करता है।
- **Authentication**: वैध सत्र की आवश्यकता है
- **Parameters**:
  - `serverId`: सर्वर पहचानकर्ता
- **Response**:

  ```json
  {
    "csrfToken": "csrf-token-string",
    "serverId": "server-id"
  }
  ```

- **Error Responses**:
  - `401`: अमान्य या समाप्त सत्र
  - `500`: CSRF टोकन उत्पन्न करने में विफल
- **Notes**:
  - पासवर्ड अपडेट ऑपरेशनों के साथ उपयोग के लिए CSRF टोकन लौटाता है
  - टोकन उत्पन्न करने के लिए सत्र वैध होना चाहिए

## Update Server Password - `/api/servers/:serverId/password` {/* #update-server-password---apiserversserveridpassword */}
- **Endpoint**: `/api/servers/:serverId/password`
- **Method**: PATCH
- **Description**: किसी विशिष्ट सर्वर के लिए पासवर्ड अपडेट करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Parameters**:
  - `serverId`: सर्वर पहचानकर्ता
- **Request Body**:

  ```json
  {
    "password": "new-password"
  }
  ```

- **Response**:

  ```json
  {
    "message": "Password updated successfully",
    "serverId": "server-id"
  }
  ```

- **Error Responses**:
  - `400`: पासवर्ड एक स्ट्रिंग होनी चाहिए
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `500`: पासवर्ड अपडेट करने में विफल
- **Notes**:
  - पासवर्ड को साफ़ करने के लिए पासवर्ड एक खाली स्ट्रिंग हो सकता है
  - पासवर्ड को सीक्रेट्स मैनेजमेंट सिस्टम का उपयोग करके सुरक्षित रूप से संग्रहीत किया जाता है

## उपयोगकर्ता प्रबंधन {/* #user-management */}

### सर्वर समूह - `/api/server-groups` {/* #server-groups---apiserver-groups */}
- **Endpoint**: `/api/server-groups`
- **Method**: GET, POST
- **Description**: GET साइन-इन किए गए उपयोगकर्ता को दिखाई देने वाले समूह लौटाता है, जिसमें सदस्यों की संख्या भी शामिल है। POST एक समूह बनाता है। नाम 1–80 वर्णों का होता है और केस को अनदेखा करते हुए अद्वितीय होता है। एक सर्वर एक समूह या कोई नहीं से संबंधित होता है।
- **Authentication**: दृश्य समूहों को सूचीबद्ध करने के लिए एक प्रमाणित सत्र की आवश्यकता होती है। POST और संबंधित प्रशासन रूट के लिए एक प्रशासक की आवश्यकता होती है; केवल स्थिति बदलने वाले अनुरोधों के लिए CSRF टोकन की आवश्यकता होती है।
- **Related routes**:
  - `GET`, `PATCH`, और `DELETE` `/api/server-groups/:id` विलोपन प्रभाव को पढ़ते हैं, नाम बदलते हैं, या हटाते हैं। हटाने से सर्वर अनग्रुप हो जाते हैं, सभी-सर्वर एक्सेस को पुनर्स्थापित किए बिना उपयोगकर्ता समूह एक्सेस साफ़ हो जाता है, और उस समूह का सारांश सेवानिवृत्त हो जाता है। सर्वर, बैकअप, और डिलीवरी इतिहास बने रहते हैं
  - `GET /api/server-groups/roster` प्रत्येक समूह को उसके बैकअप ईमेल प्राप्तकर्ता और प्रत्येक सर्वर के साथ लौटाता है, जिसमें अनग्रुप किए गए सर्वर भी शामिल हैं। एक प्रशासक सत्र की आवश्यकता है
  - `GET /api/server-groups/:id/recipients` समूह के बैकअप ईमेल पते पढ़ता है। `PUT` उन्हें एक `recipients` स्ट्रिंग का उपयोग करके बदल देता है। पते अल्पविराम, अर्धविराम, या नई पंक्ति द्वारा अलग किए जाते हैं; एक खाली स्ट्रिंग सूची को साफ़ कर देती है। ये प्राप्तकर्ता पात्र बैकअप और अतिदेय ईमेल में जोड़े जाते हैं और दैनिक सारांश से अलग होते हैं
  - `POST /api/server-groups/moves/preview` के साथ `{ "serverIds", "groupId" }` एक बल्क मूव का पूर्वावलोकन करता है। `groupId` अनग्रुप किए गए के लिए शून्य हो सकता है। गंतव्य में पहले से मौजूद सर्वर छोड़ दिए जाते हैं। प्रतिक्रिया में वर्तमान सदस्यता का एक `revision` शामिल है
  - `{ "serverIds", "groupId", "revision" }` के साथ `POST /api/server-groups/moves` उस पूर्वावलोकन को एक लेनदेन में प्रतिबद्ध करता है। एक पुराना `revision` `409` लौटाता है और कुछ भी नहीं लिखता है
  - `{ "serverId", "groupId" }` के साथ `POST /api/server-groups/impact` पूर्वावलोकन करता है कि किसे एक्सेस मिलता है या खो जाता है
  - `{ "groupId" }` (या अनग्रुप किए गए के लिए `null`) के साथ `PATCH /api/servers/:serverId/group` एक सर्वर को स्थानांतरित करता है। यह सर्वर मेटाडेटा अपडेट से अलग है, जो अभी भी छोड़े गए URL, उपनाम, और नोट फ़ील्ड को साफ़ करता है
  - किसी समूह को हटाने से उससे संबंधित रीड और अपलोड API कुंजियाँ भी अक्षम हो जाती हैं। उनकी संग्रहीत समूह आईडी रखी जाती है, इसलिए उन्हें अप्रतिबंधित कुंजियों के रूप में फिर से सक्षम नहीं किया जा सकता है
  - सर्वर को मर्ज करना तब विफल हो जाता है जब लक्ष्य और स्रोत एक से अधिक नामित समूह से संबंधित होते हैं

### उपयोगकर्ता सूची - `/api/users` {/* #list-users---apiusers */}
- **Endpoint**: `/api/users`
- **Method**: GET
- **Description**: पेजिंग और वैकल्पिक खोज फ़िल्टरिंग के साथ सभी उपयोगकर्ताओं को सूचीबद्ध करता है। लॉगिन इतिहास और खाता स्थिति सहित उपयोगकर्ता जानकारी लौटाता है।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
- **Query Parameters**:
  - `page` (वैकल्पिक): पृष्ठ संख्या (डिफ़ॉल्ट: 1)
  - `limit` (वैकल्पिक): प्रति पृष्ठ आइटम (डिफ़ॉल्ट: 50)
  - `search` (वैकल्पिक): उपयोगकर्ता नाम से फ़िल्टर करने के लिए खोज शब्द
- **Response**:

  ```json
  {
    "users": [
      {
        "id": "user-id",
        "username": "admin",
        "isAdmin": true,
        "accessAllServers": true,
        "accessMode": "all",
        "accessGroupId": null,
        "serverIds": [],
        "mustChangePassword": false,
        "createdAt": "2024-01-01T00:00:00Z",
        "lastLoginAt": "2024-01-15T10:30:00Z",
        "lastLoginIp": "192.168.1.100",
        "failedLoginAttempts": 0,
        "lockedUntil": null,
        "isLocked": false
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 5,
      "totalPages": 1
    }
  }
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: वर्जित - एडमिन विशेषाधिकार आवश्यक
  - `500`: आंतरिक सर्वर त्रुटि
- **Notes**:
  - केवल एडमिन उपयोगकर्ताओं के लिए सुलभ
  - पेजिंग और खोज फ़िल्टरिंग का समर्थन करता है
  - लॉक स्थिति सहित उपयोगकर्ता खाता स्थिति लौटाता है

### उपयोगकर्ता बनाएं - `/api/users` {/* #create-user---apiusers */}
- **Endpoint**: `/api/users`
- **Method**: POST
- **Description**: एक नया उपयोगकर्ता खाता बनाता है। एक अस्थायी पासवर्ड उत्पन्न कर सकता है या प्रदान किए गए पासवर्ड का उपयोग कर सकता है।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "username": "newuser",
    "password": "optional-password",
    "isAdmin": false,
    "requirePasswordChange": true,
    "accessAllServers": false,
    "serverIds": ["server-id"]
  }
  ```

- `username`: आवश्यक, 3-50 वर्णों का होना चाहिए, अद्वितीय
  - `password`: वैकल्पिक, यदि प्रदान नहीं किया गया है तो एक सुरक्षित अस्थायी पासवर्ड उत्पन्न होता है
  - `isAdmin`: वैकल्पिक, डिफ़ॉल्ट गलत। एडमिन उपयोगकर्ताओं को हमेशा हर सर्वर प्राप्त होता है
  - `requirePasswordChange`: वैकल्पिक, डिफ़ॉल्ट सही
  - `accessAllServers`: वैकल्पिक, डिफ़ॉल्ट सही। जब गलत होता है, तो `serverIds` सर्वर का एकमात्र सेट है जिसे वह उपयोगकर्ता देख सकता है। इस लीगेसी व्यवहार को बनाए रखने के लिए `accessMode` को छोड़ दें
  - `accessMode`: वैकल्पिक `all`, `servers`, या `group`। मोड परस्पर अनन्य हैं। एडमिनिस्ट्रेटर हमेशा `all` के रूप में संग्रहीत होते हैं
  - `accessGroupId`: आवश्यक जब `accessMode` `group` हो। अज्ञात समूहों को अस्वीकार कर दिया जाता है। समूह एक्सेस कोई `serverIds` संग्रहीत नहीं करता है और प्रत्येक अनुरोध पर वर्तमान सदस्यता का पालन करता है
  - `serverIds`: मौजूदा सर्वर आईडी की वैकल्पिक सरणी। अज्ञात आईडी को अस्वीकार कर दिया जाता है। जब उपयोगकर्ता एडमिन हो या एक्सेस `all` हो तो अनदेखा किया जाता है। समूह के साथ अस्वीकार कर दिया गया
- **Response**:

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "newuser",
      "isAdmin": false,
      "mustChangePassword": true,
      "accessAllServers": true,
      "serverIds": []
    },
    "temporaryPassword": "generated-password-123"
  }
  ```

- `temporaryPassword` केवल तभी शामिल किया जाता है यदि पासवर्ड स्वतः-जनरेट किया गया हो
- **Error Responses**:
  - `400`: अमान्य उपयोगकर्ता नाम प्रारूप, पासवर्ड नीति का उल्लंघन, या सत्यापन त्रुटियाँ
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: वर्जित - एडमिन विशेषाधिकार आवश्यक
  - `409`: उपयोगकर्ता नाम पहले से मौजूद है
  - `500`: आंतरिक सर्वर त्रुटि
- **Notes**:
  - केवल एडमिन उपयोगकर्ताओं के लिए सुलभ
  - उपयोगकर्ता नाम केस-असंवेदनशील है और लोअरकेस में संग्रहीत किया जाता है
  - यदि पासवर्ड प्रदान नहीं किया गया है, तो 12-वर्णों का एक सुरक्षित पासवर्ड जनरेट किया जाता है
  - जनरेट किए गए अस्थायी पासवर्ड प्रतिक्रिया में केवल एक बार लौटाए जाते हैं
  - उपयोगकर्ता निर्माण को ऑडिट लॉग में दर्ज किया जाता है

### Update User - `/api/users/:id` {/* #update-user---apiusersid */}
- **Endpoint**: `/api/users/:id`
- **Method**: PATCH
- **Description**: उपयोगकर्ता जानकारी को अपडेट करता है जिसमें उपयोगकर्ता नाम, एडमिन स्थिति, पासवर्ड परिवर्तन की आवश्यकता, और पासवर्ड रीसेट शामिल हैं।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
- **Parameters**:
  - `id`: अपडेट करने के लिए उपयोगकर्ता ID
- **Request Body**:

  ```json
  {
    "username": "updated-username",
    "isAdmin": true,
    "requirePasswordChange": false,
    "resetPassword": true,
    "password": "optional-custom-password",
    "accessAllServers": false,
    "serverIds": ["server-id"]
  }
  ```

- सभी फ़ील्ड वैकल्पिक हैं
  - `accessAllServers`, `accessMode`, `accessGroupId`, और `serverIds`: निर्माण के समान नियम। किसी उपयोगकर्ता को एडमिन के रूप में प्रमोट करने पर सभी सर्वर का एक्सेस संग्रहीत हो जाता है। एडमिन को डिमोट करने पर, जब तक उसी अनुरोध में कोई कस्टम सूची या समूह नहीं भेजा जाता, तब तक यह फिर से सभी सर्वर पर शुरू होता है। किसी समूह को हटाने से `accessGroupId` साफ़ हो जाता है और उस उपयोगकर्ता के पास कोई सर्वर नहीं बचता
  - `resetPassword`: यदि true है, तो एक नया पासवर्ड सेट करता है। `password`, जब प्रदान किया जाता है, तो नीति जाँच के बाद उपयोग किया जाता है। जब `password` को छोड़ दिया जाता है, तो एक अस्थायी पासवर्ड जनरेट किया जाता है
  - `requirePasswordChange`: `resetPassword` के साथ, डिफ़ॉल्ट रूप से true होता है। must-change-password फ़्लैग को साफ़ करने के लिए `false` भेजें
- **Response** (पासवर्ड रीसेट के साथ):

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "updated-username",
      "isAdmin": true,
      "mustChangePassword": true,
      "accessAllServers": true,
      "serverIds": []
    },
    "temporaryPassword": "new-temp-password-456"
  }
  ```

- **Response** (पासवर्ड रीसेट के बिना):

  ```json
  {
    "user": {
      "id": "user-id",
      "username": "updated-username",
      "isAdmin": true,
      "mustChangePassword": false,
      "accessAllServers": true,
      "serverIds": []
    }
  }
  ```

- **Error Responses**:
  - `400`: अमान्य इनपुट या सत्यापन त्रुटियाँ
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: वर्जित - एडमिन विशेषाधिकार आवश्यक
  - `404`: उपयोगकर्ता नहीं मिला
  - `409`: उपयोगकर्ता नाम पहले से मौजूद है (यदि उपयोगकर्ता नाम बदल रहे हैं)
  - `500`: आंतरिक सर्वर त्रुटि
- **Notes**:
  - केवल एडमिन उपयोगकर्ताओं के लिए सुलभ
  - उपयोगकर्ता नाम परिवर्तनों को विशिष्टता के लिए सत्यापित किया जाता है
  - छोड़े गए पासवर्ड रीसेट से 12-वर्णों का एक सुरक्षित अस्थायी पासवर्ड जनरेट होता है, जो एक बार लौटाया जाता है
  - प्रदान किया गया पासवर्ड रीसेट पासवर्ड नीति को पूरा करना चाहिए और इसे वापस नहीं लौटाया जाता है
  - सभी परिवर्तनों को ऑडिट लॉग में दर्ज किया जाता है

### उपयोगकर्ता हटाएं - `/api/users/:id` {/* #delete-user---apiusersid */}
- **Endpoint**: `/api/users/:id`
- **Method**: DELETE
- **Description**: एक उपयोगकर्ता खाता हटाता है। स्वयं को या अंतिम एडमिन खाते को हटाने से रोकता है।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
- **Parameters**:
  - `id`: हटाने के लिए उपयोगकर्ता ID
- **Response**:

  ```json
  {
    "success": true,
    "message": "User deleted successfully"
  }
  ```

- **Error Responses**:
  - `400`: अपने स्वयं के खाते या अंतिम एडमिन खाते को हटाया नहीं जा सकता
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: वर्जित - एडमिन विशेषाधिकार आवश्यक
  - `404`: उपयोगकर्ता नहीं मिला
  - `500`: आंतरिक सर्वर त्रुटि
- **Notes**:
  - केवल एडमिन उपयोगकर्ताओं के लिए सुलभ
  - अपने स्वयं के खाते को हटाया नहीं जा सकता
  - अंतिम एडमिन खाते को हटाया नहीं जा सकता (कम से कम एक एडमिन शेष रहना चाहिए)
  - उपयोगकर्ता विलोपन को ऑडिट लॉग में दर्ज किया जाता है
  - संबंधित सत्र स्वचालित रूप से हटा दिए जाते हैं (कैस्केड)

## ऑडिट लॉग प्रबंधन {/* #audit-log-management */}

### List Audit Logs - `/api/audit-log` {/* #list-audit-logs---apiaudit-log */}
- **Endpoint**: `/api/audit-log`
- **Method**: GET
- **Description**: फ़िल्टरिंग, पेजिनेशन और खोज क्षमताओं के साथ ऑडिट लॉग प्रविष्टियाँ प्राप्त करता है। पेज-आधारित और ऑफ़सेट-आधारित दोनों पेजिनेशन का समर्थन करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है (लॉग-इन उपयोगकर्ता आवश्यक)
- **Query Parameters**:
  - `page` (वैकल्पिक): पृष्ठ-आधारित पेजिनेशन के लिए पृष्ठ संख्या
  - `offset` (वैकल्पिक): ऑफ़सेट-आधारित पेजिनेशन के लिए ऑफ़सेट (पृष्ठ से अधिक प्राथमिकता)
  - `limit` (वैकल्पिक): प्रति पृष्ठ आइटम (डिफ़ॉल्ट: 50)
  - `startDate` (वैकल्पिक): इस दिनांक से लॉग फ़िल्टर करें (ISO प्रारूप)
  - `endDate` (वैकल्पिक): इस दिनांक तक लॉग फ़िल्टर करें (ISO प्रारूप)
  - `userId` (वैकल्पिक): उपयोगकर्ता ID द्वारा फ़िल्टर करें
  - `username` (वैकल्पिक): उपयोगकर्ता नाम से फ़िल्टर करें
  - `action` (वैकल्पिक): क्रिया नाम द्वारा फ़िल्टर करें
  - `category` (वैकल्पिक): श्रेणी द्वारा फ़िल्टर करें (`auth`, `user_management`, `config`, `backup`, `server`)
  - `status` (वैकल्पिक): स्थिति द्वारा फ़िल्टर करें (`success`, `failure`, `error`)
- **Response**:

  ```json
  {
    "logs": [
      {
        "id": 1,
        "timestamp": "2024-01-15T10:30:00Z",
        "userId": "user-id",
        "username": "admin",
        "action": "login",
        "category": "auth",
        "targetType": "user",
        "targetId": "user-id",
        "status": "success",
        "ipAddress": "192.168.1.100",
        "userAgent": "Mozilla/5.0...",
        "details": {
          "is_admin": true
        },
        "errorMessage": null
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 150,
      "totalPages": 3
    }
  }
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `500`: आंतरिक सर्वर त्रुटि
- **Notes**:
  - पृष्ठ-आधारित (`page`) और ऑफ़सेट-आधारित (`offset`) दोनों पेजिनेशन का समर्थन करता है
  - `details` फ़ील्ड में अतिरिक्त संदर्भ के साथ पार्स किया गया JSON होता है
  - सभी ऑडिट लॉग क्वेरी लॉग की जाती हैं

### ऑडिट लॉग फ़िल्टर मान प्राप्त करें - `/api/audit-log/filters` {/* #get-audit-log-filter-values---apiaudit-logfilters */}
- **एंडपॉइंट**: `/api/audit-log/filters`
- **विधि**: GET
- **विवरण**: ऑडिट लॉग को फ़िल्टर करने के लिए उपलब्ध विशिष्ट फ़िल्टर मान प्राप्त करता है। यह ऑडिट लॉग डेटाबेस में मौजूद सभी अलग-अलग क्रियाएं, श्रेणियां और स्थितियां लौटाता है। UI में फ़िल्टर ड्रॉपडाउन को भरने के लिए उपयोगी है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है (लॉग-इन उपयोगकर्ता आवश्यक)
- **Response**:

  ```json
  {
    "actions": [
      "login",
      "logout",
      "user_created",
      "user_updated",
      "config_updated"
    ],
    "categories": [
      "auth",
      "user_management",
      "config",
      "backup",
      "server"
    ],
    "statuses": [
      "success",
      "failure",
      "error"
    ]
  }
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `500`: आंतरिक सर्वर त्रुटि
- **Notes**:
  - ऑडिट लॉग डेटाबेस से अद्वितीय मानों की सरणी लौटाता है
  - मान वर्णानुक्रम में क्रमबद्ध होते हैं
  - यदि कोई डेटा मौजूद नहीं है या त्रुटि होने पर खाली सरणी लौटाई जाती है
  - फ़िल्टर ड्रॉपडाउन को गतिशील रूप से पॉप्युलेट करने के लिए ऑडिट लॉग व्यूअर द्वारा उपयोग किया जाता है

### Download Audit Logs - `/api/audit-log/download` {/* #download-audit-logs---apiaudit-logdownload */}
- **Endpoint**: `/api/audit-log/download`
- **Method**: GET
- **Description**: वैकल्पिक फ़िल्टरिंग के साथ CSV या JSON प्रारूप में ऑडिट लॉग डाउनलोड करता है। बाहरी विश्लेषण और रिपोर्टिंग के लिए उपयोगी है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है (लॉग-इन उपयोगकर्ता आवश्यक)
- **Query Parameters**:
  - `format` (वैकल्पिक): निर्यात प्रारूप - `csv` या `json` (डिफ़ॉल्ट: `csv`)
  - `startDate` (वैकल्पिक): इस दिनांक से लॉग फ़िल्टर करें (ISO प्रारूप)
  - `endDate` (वैकल्पिक): इस दिनांक तक लॉग फ़िल्टर करें (ISO प्रारूप)
  - `userId` (वैकल्पिक): उपयोगकर्ता ID द्वारा फ़िल्टर करें
  - `username` (वैकल्पिक): उपयोगकर्ता नाम से फ़िल्टर करें
  - `action` (वैकल्पिक): क्रिया नाम द्वारा फ़िल्टर करें
  - `category` (वैकल्पिक): श्रेणी द्वारा फ़िल्टर करें
  - `status` (वैकल्पिक): स्थिति द्वारा फ़िल्टर करें
- **Response** (CSV):
  - Content-Type: `text/csv`
  - Content-Disposition: `attachment; filename="audit-log-YYYY-MM-DD.csv"`
  - हेडर के साथ CSV फ़ाइल: ID, दिनांक, उपयोगकर्ता ID, उपयोगकर्ता नाम, क्रिया, श्रेणी, लक्ष्य प्रकार, लक्ष्य ID, स्थिति, IP पता, यूज़र एजेंट, विवरण, त्रुटि संदेश
- **Response** (JSON):
  - Content-Type: `application/json`
  - Content-Disposition: `attachment; filename="audit-log-YYYY-MM-DD.json"`
  - ऑडिट लॉग प्रविष्टियों की JSON सरणी
- **Error Responses**:
  - `400`: निर्यात करने के लिए कोई लॉग नहीं
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `500`: आंतरिक सर्वर त्रुटि
- **Notes**:
  - निर्यात सीमा 10,000 रिकॉर्ड है
  - CSV प्रारूप विशेष वर्णों को ठीक से एस्केप करता है
  - CSV में विवरण फ़ील्ड JSON-स्ट्रिंगिफाइड है
  - फ़ाइल नाम में वर्तमान दिनांक शामिल है

### Cleanup Audit Logs - `/api/audit-log/cleanup` {/* #cleanup-audit-logs---apiaudit-logcleanup */}
- **Endpoint**: `/api/audit-log/cleanup`
- **Method**: POST
- **Description**: प्रतिधारण अवधि के आधार पर पुराने ऑडिट लॉग की सफाई को मैन्युअल रूप से ट्रिगर करता है। क्या हटाया जाएगा, इसका पूर्वावलोकन करने के लिए ड्राई-रन मोड का समर्थन करता है।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "retentionDays": 90,
    "dryRun": false
  }
  ```

- `retentionDays` (वैकल्पिक): प्रतिधारण दिनों (30-365) को ओवरराइड करें, अन्यथा कॉन्फ़िगर किए गए मान का उपयोग करता है
  - `dryRun` (वैकल्पिक): यदि true है, तो केवल यह लौटाता है कि वास्तव में हटाए बिना क्या हटाया जाएगा
- **Response** (ड्राई रन):

  ```json
  {
    "dryRun": true,
    "wouldDeleteCount": 50,
    "oldestRemaining": "2024-01-01T00:00:00Z",
    "retentionDays": 90,
    "cutoffDate": "2024-01-01"
  }
  ```

- **Response** (वास्तविक सफाई):

  ```json
  {
    "success": true,
    "deletedCount": 50,
    "oldestRemaining": "2024-01-01T00:00:00Z",
    "retentionDays": 90
  }
  ```

- **Error Responses**:
  - `400`: अमान्य रिटेंशन दिन (30-365 होने चाहिए)
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: वर्जित - एडमिन विशेषाधिकार आवश्यक
  - `500`: आंतरिक सर्वर त्रुटि
- **Notes**:
  - केवल एडमिन उपयोगकर्ताओं के लिए सुलभ
  - यदि कॉन्फ़िगर नहीं है तो डिफ़ॉल्ट रिटेंशन 90 दिन है
  - क्लीनअप ऑपरेशन को ऑडिट लॉग में लॉग किया जाता है
  - ड्राई-रन मोड क्लीनअप प्रभाव का पूर्वावलोकन करने के लिए उपयोगी है

### ऑडिट लॉग रिटेंशन प्राप्त करें - `/api/audit-log/retention` {/* #get-audit-log-retention---apiaudit-logretention */}
- **Endpoint**: `/api/audit-log/retention`
- **Method**: GET
- **Description**: दिनों में वर्तमान ऑडिट लॉग रिटेंशन कॉन्फ़िगरेशन प्राप्त करता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है (लॉग-इन उपयोगकर्ता की आवश्यकता नहीं है)
- **Response**:

  ```json
  {
    "retentionDays": 90
  }
  ```

- **Error Responses**:
  - `500`: आंतरिक सर्वर त्रुटि
- **Notes**:
  - यदि कॉन्फ़िगर नहीं है तो डिफ़ॉल्ट रिटेंशन 90 दिन है
  - प्रमाणीकरण के बिना एक्सेस किया जा सकता है (केवल-पढ़ने योग्य)

### ऑडिट लॉग रिटेंशन अपडेट करें - `/api/audit-log/retention` {/* #update-audit-log-retention---apiaudit-logretention */}
- **Endpoint**: `/api/audit-log/retention`
- **Method**: PATCH
- **Description**: ऑडिट लॉग रिटेंशन अवधि को दिनों में अपडेट करता है। यह सेटिंग निर्धारित करती है कि स्वचालित क्लीनअप से पहले ऑडिट लॉग को कितने समय तक रखा जाता है।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "retentionDays": 120
  }
  ```

- `retentionDays`: आवश्यक, 30 और 365 दिनों के बीच होना चाहिए
- **Response**:

  ```json
  {
    "success": true,
    "retentionDays": 120
  }
  ```

- **Error Responses**:
  - `400`: अमान्य रिटेंशन दिन (30-365 होने चाहिए)
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: वर्जित - एडमिन विशेषाधिकार आवश्यक
  - `500`: आंतरिक सर्वर त्रुटि
- **Notes**:
  - केवल एडमिन उपयोगकर्ताओं के लिए सुलभ
  - कॉन्फ़िगरेशन परिवर्तन को ऑडिट लॉग में लॉग किया जाता है
  - रिटेंशन अवधि स्वचालित और मैन्युअल क्लीनअप ऑपरेशनों को प्रभावित करती है

## API कुंजियाँ {/* #api-keys */}

### API कुंजियाँ सूचीबद्ध करें - `/api/api-keys` {/* #list-api-keys---apiapi-keys */}
- **Endpoint**: `/api/api-keys`
- **Method**: GET
- **Description**: सभी API कुंजियों को सूचीबद्ध करता है। सीक्रेट कभी वापस नहीं किए जाते हैं; प्रत्येक कुंजी में एक फिंगरप्रिंट (`Qk7v…3xTa`) शामिल होता है।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: वर्जित - एडमिन विशेषाधिकार आवश्यक
  - `500`: आंतरिक सर्वर त्रुटि

### API कुंजी बनाएं - `/api/api-keys` {/* #create-api-key---apiapi-keys */}
- **Endpoint**: `/api/api-keys`
- **Method**: POST
- **Description**: एक स्कोप वाली API कुंजी बनाता है। प्लेनटेक्स्ट सीक्रेट केवल इस रिस्पॉन्स में वापस किया जाता है।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:

  ```json
  {
    "name": "Duplicati uploads",
    "scope": "upload",
    "description": "Optional",
    "expiresAt": null,
    "groupId": null
  }
  ```

- `groupId`: वैकल्पिक। इसे छोड़ दें या प्रत्येक सर्वर के लिए `null` भेजें। एक ग्रुप आईडी इस नई रीड या अपलोड कुंजी को उस ग्रुप तक सीमित करती है। सीमा निर्माण के समय तय की जाती है।
- **Error Responses**:
  - `400`: नाम गायब है, अमान्य स्कोप (`upload` या `read`), या अज्ञात `groupId`
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: वर्जित - एडमिन विशेषाधिकार आवश्यक
  - `500`: आंतरिक सर्वर त्रुटि

### API कुंजी अपडेट करें - `/api/api-keys/:id` {/* #update-api-key---apiapi-keysid */}
- **Endpoint**: `/api/api-keys/:id`
- **Method**: PATCH
- **Description**: एक कुंजी को सक्षम या अक्षम करता है।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है

### API कुंजी हटाएं - `/api/api-keys/:id` {/* #delete-api-key---apiapi-keysid */}
- **Endpoint**: `/api/api-keys/:id`
- **Method**: DELETE
- **Description**: एक कुंजी को हटाता है। उस सीक्रेट का उपयोग करने वाले मौजूदा क्लाइंट तुरंत एक्सेस खो देते हैं।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है

## डेटाबेस प्रबंधन {/* #database-management */}

### डेटाबेस बैकअप लें - `/api/database/backup` {/* #backup-database---apidatabasebackup */}
- **Endpoint**: `/api/database/backup`
- **Method**: GET
- **Description**: बाइनरी (.db) या SQL (.sql) प्रारूप में डेटाबेस का बैकअप बनाता है। बैकअप फ़ाइल स्वचालित रूप से टाइमस्टैम्प वाले फ़ाइल नाम के साथ डाउनलोड हो जाती है।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
- **Query Parameters**:
  - `format` (वैकल्पिक): बैकअप प्रारूप - `db` (बाइनरी) या `sql` (SQL डंप)। डिफ़ॉल्ट: `db`
- **Response**:
  - Content-Type: `application/octet-stream` (.db के लिए) या `text/plain` (.sql के लिए)
  - Content-Disposition: `attachment; filename="duplistatus-backup-YYYY-MM-DDTHH-MM-SS.db"` या `.sql`
  - बाइनरी फ़ाइल सामग्री (.db के लिए) या SQL टेक्स्ट सामग्री (.sql के लिए)
- **Error Responses**:
  - `400`: अमान्य प्रारूप ("db" या "sql" होना चाहिए)
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: वर्जित - एडमिन विशेषाधिकार आवश्यक हैं
  - `500`: डेटाबेस बैकअप बनाने में विफल
- **Notes**:
  - केवल एडमिन उपयोगकर्ताओं के लिए सुलभ
  - बाइनरी प्रारूप अखंडता के लिए SQLite की बैकअप विधि का उपयोग करता है
  - SQL प्रारूप सभी डेटाबेस सामग्री का एक टेक्स्ट डंप बनाता है
  - फ़ाइल नाम में टाइमस्टैम्प सर्वर के स्थानीय टाइमज़ोन का उपयोग करता है
  - बैकअप ऑपरेशन को ऑडिट लॉग में दर्ज किया जाता है
  - अस्थायी फ़ाइलें डाउनलोड के बाद स्वचालित रूप से हटा दी जाती हैं

### डेटाबेस रिस्टोर करें - `/api/database/restore` {/* #restore-database---apidatabaserestore */}
- **Endpoint**: `/api/database/restore`
- **Method**: POST
- **Description**: बैकअप फ़ाइल (.db या .sql फ़ॉर्मैट) से डेटाबेस को रिस्टोर करता है। रिस्टोर करने से पहले एक सुरक्षा बैकअप बनाता है और सुरक्षा के लिए रिस्टोर के बाद सभी सेशन को क्लियर करता है।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**: `database` नामक फ़ाइल फ़ील्ड के साथ FormData
  - फ़ाइल `.db`, `.sqlite`, `.sqlite3` (बाइनरी प्रारूप) या `.sql` (SQL प्रारूप) में से एक होनी चाहिए
  - अधिकतम फ़ाइल का आकार: 200MB
- **Response**:

  ```json
  {
    "success": true,
    "message": "Database restored successfully from DB file",
    "safetyBackupPath": "duplistatus-backup-YYYY-MM-DDTHH-MM-SS.db",
    "requiresReauth": true
  }
  ```

- **Error Responses**:
  - `400`: कोई फ़ाइल प्रदान नहीं की गई, फ़ाइल का आकार सीमा से अधिक है, अमान्य फ़ाइल प्रारूप, या डेटाबेस अखंडता जाँच विफल रही
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: वर्जित - एडमिन विशेषाधिकार आवश्यक हैं
  - `500`: डेटाबेस रिस्टोर करने में विफल (यदि रिस्टोर विफल हो जाता है तो मूल डेटाबेस को सुरक्षा बैकअप से रिस्टोर किया जाता है)
- **Notes**:
  - केवल एडमिन उपयोगकर्ताओं के लिए सुलभ
  - रिस्टोर से पहले स्वचालित रूप से एक सुरक्षा बैकअप बनाता है
  - बाइनरी (.db) और SQL (.sql) दोनों प्रारूपों का समर्थन करता है
  - रिस्टोर के बाद डेटाबेस अखंडता को मान्य करता है
  - यदि रिस्टोर विफल हो जाता है, तो स्वचालित रूप से सुरक्षा बैकअप से रिस्टोर करता है
  - सुरक्षा के लिए सफल रिस्टोर के बाद सभी सत्र साफ़ कर दिए जाते हैं
  - यह इंगित करने के लिए `requiresReauth: true` लौटाता है कि उपयोगकर्ता को फिर से लॉग इन करने की आवश्यकता है
  - रिस्टोर ऑपरेशन को ऑडिट लॉग में दर्ज किया जाता है
  - SQL प्रारूप के लिए, निष्पादन से पहले SQL सामग्री को मान्य करता है
  - रिस्टोर के बाद डेटाबेस कनेक्शन को पुन: प्रारंभ किया जाता है
  - रिस्टोर के बाद सभी कैश अमान्य कर दिए जाते हैं

## Backup Timestamps {/* #backup-timestamps */}

### अंतिम बैकअप टाइमस्टैम्प प्राप्त करें - `/api/backups/last-timestamps` {/* #get-last-backup-timestamps---apibackupslast-timestamps */}
- **Endpoint**: `/api/backups/last-timestamps`
- **Method**: GET
- **Description**: प्रत्येक सर्वर-बैकअप संयोजन के लिए अंतिम बैकअप टाइमस्टैम्प पुनर्प्राप्त करता है। आसान लुकअप के लिए एक मैप लौटाता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Response**:

  ```json
  {
    "timestamps": {
      "server-id-1:Backup Name 1": "2024-03-20T10:00:00Z",
      "server-id-1:Backup Name 2": "2024-03-20T11:00:00Z",
      "server-id-2:Backup Name 1": "2024-03-20T12:00:00Z"
    },
    "raw": [
      {
        "server_name": "Server Name",
        "server_id": "server-id-1",
        "backup_name": "Backup Name 1",
        "date": "2024-03-20T10:00:00Z"
      }
    ]
  }
  ```

- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `500`: अंतिम बैकअप टाइमस्टैम्प लाने में विफल
- **Notes**:
  - एक मैप (`server_id:backup_name` द्वारा आसान लुकअप के लिए) और रॉ ऐरे प्रारूप दोनों लौटाता है
  - कैशिंग को रोकने के लिए कैश कंट्रोल हेडर शामिल हैं
  - सभी सर्वर-बैकअप संयोजनों में अंतिम बैकअप समय को ट्रैक करने के लिए उपयोगी
  - टाइमस्टैम्प ISO प्रारूप में हैं

## एप्लिकेशन लॉग प्रबंधन {/* #application-logs-management */}

### एप्लिकेशन लॉग प्राप्त करें - `/api/application-logs` {/* #get-application-logs---apiapplication-logs */}
- **एंडपॉइंट**: `/api/application-logs`
- **विधि**: GET
- **विवरण**: लॉग फ़ाइलों से एप्लिकेशन लॉग प्रविष्टियाँ प्राप्त करता है। यह टेल (tail) कार्यक्षमता के साथ वर्तमान और रोटेट की गई लॉग फ़ाइलों को पढ़ने का समर्थन करता है।
- **Authentication**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
- **Query Parameters**:
  - `file` (वैकल्पिक): पढ़ने के लिए लॉग फ़ाइल का नाम - `application.log`, `application.log.1`, `application.log.2`, आदि। यदि प्रदान नहीं किया गया है, तो उपलब्ध फ़ाइलों की सूची लौटाता है
  - `tail` (वैकल्पिक): फ़ाइल के अंत से लौटाने के लिए पंक्तियों की संख्या (डिफ़ॉल्ट: 1000, न्यूनतम: 1, अधिकतम: 10000)
- **Response** (फ़ाइल पैरामीटर के साथ):

  ```json
  {
    "logs": "log content as string...",
    "fileSize": 1024000,
    "lastModified": "2024-03-20T10:00:00Z",
    "lineCount": 5000,
    "currentFile": "application.log",
    "availableFiles": ["application.log", "application.log.1", "application.log.2"]
  }
  ```

- **Response** (बिना फ़ाइल पैरामीटर के):

  ```json
  {
    "logs": "",
    "fileSize": 0,
    "lastModified": "2024-03-20T10:00:00Z",
    "lineCount": 0,
    "currentFile": "",
    "availableFiles": ["application.log", "application.log.1", "application.log.2"]
  }
  ```

- **त्रुटि** प्रतिक्रियाएं:
  - `400`: अमान्य tail पैरामीटर (1-10000 होना चाहिए) या अमान्य फ़ाइल पैरामीटर प्रारूप
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: वर्जित - एडमिन विशेषाधिकार आवश्यक
  - `404`: लॉग फ़ाइल नहीं मिली
  - `500`: लॉग फ़ाइल पढ़ने में विफल
- **नोट्स**:
  - केवल एडमिन उपयोगकर्ताओं के लिए सुलभ
  - वर्तमान लॉग फ़ाइल और रोटेट की गई लॉग फ़ाइलों (10 रोटेट की गई फ़ाइलों तक) को पढ़ने का समर्थन करता है
  - निर्दिष्ट लॉग फ़ाइल से अंतिम N पंक्तियाँ (tail) लौटाता है
  - लॉग फ़ाइल का नाम पर्यावरण चर द्वारा निर्धारित किया जाता है (डिफ़ॉल्ट: `application.log`)
  - जब फ़ाइल पैरामीटर प्रदान नहीं किया जाता है, तो उपलब्ध लॉग फ़ाइलों की सूची लौटाता है
  - डायरेक्टरी ट्रैवर्सल हमलों को रोकने के लिए फ़ाइल नामों को मान्य किया जाता है
  - रोटेट की गई फ़ाइलें क्रमिक रूप से क्रमांकित होती हैं (`.1`, `.2`, आदि)

### एप्लिकेशन लॉग एक्सपोर्ट करें - `/api/application-logs/export` {/* #export-application-logs---apiapplication-logsexport */}
- **एंडपॉइंट**: `/api/application-logs/export`
- **विधि**: GET
- **विवरण**: फ़िल्टर किए गए टेक्स्ट प्रारूप में एप्लिकेशन लॉग प्रविष्टियों को एक्सपोर्ट करता है। लॉग स्तर और सर्च स्ट्रिंग द्वारा फ़िल्टर करने का समर्थन करता है।
- **प्रमाणीकरण**: एडमिन विशेषाधिकार, वैध सत्र और CSRF टोकन की आवश्यकता है
- **क्वेरी पैरामीटर**:
  - `file` (आवश्यक): एक्सपोर्ट करने के लिए लॉग फ़ाइल का नाम - `application.log`, `application.log.1`, `application.log.2`, आदि।
  - `logLevels` (वैकल्पिक): शामिल करने के लिए लॉग स्तरों की अल्पविराम से अलग की गई सूची - `INFO`, `WARN`, `ERROR` (डिफ़ॉल्ट: `INFO,WARN,ERROR`)
  - `search` (वैकल्पिक): लॉग पंक्तियों को फ़िल्टर करने के लिए सर्च स्ट्रिंग (केस-असंवेदनशील)
- **प्रतिक्रिया**:
  - Content-Type: `text/plain`
  - Content-Disposition: `attachment; filename="duplistatus-logs-YYYY-MM-DDTHH-MM-SS.txt"`
  - सादा टेक्स्ट के रूप में फ़िल्टर की गई लॉग सामग्री
- **त्रुटि** प्रतिक्रियाएं:
  - `400`: फ़ाइल पैरामीटर आवश्यक है या अमान्य फ़ाइल पैरामीटर प्रारूप
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `403`: वर्जित - एडमिन विशेषाधिकार आवश्यक
  - `500`: लॉग एक्सपोर्ट करने में विफल
- **नोट्स**:
  - केवल एडमिन उपयोगकर्ताओं के लिए सुलभ
  - लॉग स्तर और खोज मानदंडों के आधार पर फ़िल्टर की गई लॉग प्रविष्टियों को एक्सपोर्ट करता है
  - लॉग स्तरों द्वारा फ़िल्टर करने का समर्थन करता है: `INFO`, `WARN`, `ERROR`
  - सर्च स्ट्रिंग फ़िल्टरिंग केस-असंवेदनशील है
  - खाली पंक्तियाँ स्वचालित रूप से फ़िल्टर कर दी जाती हैं
  - लॉग फ़ाइल का नाम पर्यावरण चर द्वारा निर्धारित किया जाता है (डिफ़ॉल्ट: `application.log`)
  - डायरेक्टरी ट्रैवर्सल हमलों को रोकने के लिए फ़ाइल नामों को मान्य किया जाता है
  - एक्सपोर्ट की गई फ़ाइल में फ़ाइल नाम में टाइमस्टैम्प शामिल होता है
  - बाहरी विश्लेषण और समस्या निवारण के लिए उपयोगी
