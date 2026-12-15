# प्रमाणीकरण और सुरक्षा {/* #authentication--security */}

API अनधिकृत पहुँच और संभावित डेनियल-ऑफ़-सर्विस हमलों को रोकने के लिए सभी डेटाबेस राइट ऑपरेशन्स के लिए सेशन-आधारित प्रमाणीकरण और CSRF सुरक्षा के संयोजन का उपयोग करता है। duplicati और Homepage द्वारा उपयोग किए जाने वाले बाहरी APIs CSRF से मुक्त रहते हैं। वे वैकल्पिक रूप से एक स्कोप वाले API कुंजियाँ और/या एक IP अनुमति सूची (दोनों डिफ़ॉल्ट रूप से बंद) की आवश्यकता रख सकते हैं। `/api/upload` में एक कॉन्फ़िगर करने योग्य बॉडी-आकार सीमा और दर सीमा भी है।

## सेशन-आधारित प्रमाणीकरण {/* #session-based-authentication */}

सुरक्षित एंडपॉइंट्स के लिए एक वैध सेशन कुकी और CSRF टोकन की आवश्यकता होती है। सेशन सिस्टम सभी सुरक्षित ऑपरेशन्स के लिए सुरक्षित प्रमाणीकरण प्रदान करता है।

### सेशन प्रबंधन {/* #session-management */}
1. **Create Session**: एक नया सेशन बनाने के लिए `/api/session` पर POST करें
2. **Get CSRF Token**: सेशन के लिए CSRF टोकन प्राप्त करने के लिए `/api/csrf` पर GET करें
3. **Include in Requests**: सुरक्षित अनुरोधों के साथ सेशन कुकी और CSRF टोकन भेजें
4. **Validate Session**: सेशन अभी भी वैध है या नहीं, यह जाँचने के लिए `/api/session` पर GET करें
5. **Delete Session**: लॉग आउट करने और सेशन साफ़ करने के लिए `/api/session` पर DELETE करें

### CSRF सुरक्षा {/* #csrf-protection */}
सभी स्थिति-परिवर्तन ऑपरेशन्स के लिए एक वैध CSRF टोकन की आवश्यकता होती है जो वर्तमान सेशन से मेल खाता हो। CSRF टोकन को सुरक्षित एंडपॉइंट्स के लिए `X-CSRF-Token` हेडर में शामिल किया जाना चाहिए।

### सुरक्षित एंडपॉइंट्स {/* #protected-endpoints */}
डेटाबेस डेटा को संशोधित करने वाले सभी एंडपॉइंट्स के लिए सेशन प्रमाणीकरण और CSRF टोकन की आवश्यकता होती है:

- **सर्वर प्रबंधन**: `/api/servers/:id` (PATCH, DELETE), `/api/servers/:id/server-url` (PATCH), `/api/servers/:id/password` (PATCH, GET)
- **कॉन्फ़िगरेशन प्रबंधन**: `/api/configuration/email` (GET, POST, DELETE), `/api/configuration/unified` (GET), `/api/configuration/ntfy` (GET), `/api/configuration/notifications` (GET, POST), `/api/configuration/backup-settings` (POST), `/api/configuration/templates` (POST), `/api/configuration/overdue-tolerance` (GET, POST), `/api/configuration/daily-summary` (GET, POST), `/api/configuration/daily-summary/send` (POST), `/api/configuration/daily-summary/retry` (POST), `/api/configuration/daily-summary/preview` (POST)
- **नोटिफिकेशन सिस्टम**: `/api/notifications/test` (POST), `/api/notifications/preview` (POST), `/api/notification-channel-alerts` (GET, POST) - एडमिन आवश्यक; POST के लिए CSRF टोकन भी आवश्यक है
- **Cron कॉन्फ़िगरेशन**: `/api/cron-config` (GET, POST)
- **Cron प्रॉक्सी**: `/api/cron/*` (GET, POST) - cron सेवा के लिए अनुरोधों को प्रॉक्सी करता है। POST के लिए एक एडमिन की आवश्यकता होती है। cron प्रक्रिया डिफ़ॉल्ट रूप से `127.0.0.1` से बाइंड होती है; cron-service रूट को बदलने के लिए `X-Cron-Service-Secret` की आवश्यकता होती है जब `CRON_SERVICE_SECRET` सेट हो।
- **सेशन प्रबंधन**: `/api/session` (POST, GET, DELETE), `/api/csrf` (GET)
- **चार्ट डेटा**: `/api/chart-data/*` (GET)
- **डैशबोर्ड**: `/api/dashboard` (GET)
- **सर्वर विवरण**: `/api/servers` (GET), `/api/servers/:id` (GET), `/api/detail/:serverId` (GET)
- **ऑडिट लॉग**: `/api/audit-log` (GET), `/api/audit-log/download` (GET), `/api/audit-log/filters` (GET), `/api/audit-log/retention` (PATCH), `/api/audit-log/cleanup` (POST) - राइट ऑपरेशन्स के लिए एडमिन आवश्यक
- **उपयोगकर्ता प्रबंधन**: `/api/users` (GET, POST, PATCH, DELETE) - एडमिन आवश्यक
- **डेटाबेस प्रबंधन**: `/api/database/backup` (GET), `/api/database/restore` (POST) - एडमिन आवश्यक
- **एप्लिकेशन लॉग**: `/api/application-logs` (GET), `/api/application-logs/export` (GET) - एडमिन आवश्यक
- **बैकअप संग्रह**: `/api/backups/collect` (POST) - सेशन और CSRF टोकन की आवश्यकता है
- **बैकअप शेड्यूल सिंक**: `/api/backups/sync-schedule` (POST) - सेशन और CSRF टोकन की आवश्यकता है
- **अतिदेय जाँच**: `/api/notifications/check-overdue` (POST) - सेशन और CSRF टोकन की आवश्यकता है
- **अतिदेय टाइमस्टैम्प साफ़ करें**: `/api/notifications/clear-overdue-timestamps` (POST) - सेशन और CSRF टोकन की आवश्यकता है

### बाहरी एंडपॉइंट्स {/* #external-endpoints */}
ये रूट सेशन कुकीज़ या CSRF का उपयोग नहीं करते हैं। प्रमाणीकरण वैकल्पिक है और सेटिंग्स में कॉन्फ़िगर किया गया है:

- `/api/upload` - duplicati से बैकअप डेटा अपलोड (अपलोड-स्कोप कुंजी, आकार और दर सीमाएं)
- `/api/lastbackup/:serverId` - नवीनतम बैकअप स्थिति (रीड-स्कोप कुंजी)
- `/api/lastbackups/:serverId` - नवीनतम बैकअप स्थिति (रीड-स्कोप कुंजी)
- `/api/summary` - समग्र सारांश डेटा (रीड-स्कोप कुंजी)
- `/api/health` - स्वास्थ्य जाँच एंडपॉइंट (कभी कुंजीबद्ध नहीं; सस्ता SQLite प्रोब; प्रति-IP दर सीमा)
- `/api/ping` - कनेक्टिविटी प्रोब (कभी कुंजीबद्ध नहीं; प्रति-IP दर सीमा)

जब **Require API keys** बंद होता है, तो पहले चार रूट कुंजी के साथ या उसके बिना अनुरोध स्वीकार करते हैं: एक वैध मिलान-स्कोप कुंजी रिकॉर्ड की जाती है; एक खराब कुंजी को अनदेखा कर दिया जाता है। जब स्विच चालू होता है, तो वे वैध कुंजी के बिना `401` और कुंजी स्कोप मेल न खाने पर `403` लौटाते हैं। `/api/health` और `/api/ping` कभी भी कुंजियों का उपयोग नहीं करते हैं। [API कुंजियाँ](../user-guide/settings/api-keys-settings.md) और [IP अनुमति सूची](../user-guide/settings/ip-allowlist-settings.md) देखें।

### उपयोग का उदाहरण (सेशन + CSRF) {/* #usage-example-session--csrf */}

```typescript
// 1. Create session
const sessionResponse = await fetch('/api/session', { method: 'POST' });
const { sessionId } = await sessionResponse.json();

// 2. Get CSRF token
const csrfResponse = await fetch('/api/csrf', {
  headers: { 'Cookie': `session=${sessionId}` }
});
const { csrfToken } = await csrfResponse.json();

// 3. Make protected request
const response = await fetch('/api/servers/server-id', {
  method: 'PATCH',
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': csrfToken,
    'Cookie': `session=${sessionId}`
  },
  body: JSON.stringify({
    alias: 'Updated Server Name',
    note: 'Updated notes'
  })
});
```

## प्रमाणीकरण एंडपॉइंट्स {/* #authentication-endpoints */}

### लॉगिन - `/api/auth/login` {/* #login---apiauthlogin */}
- **एंडपॉइंट**: `/api/auth/login`
- **विधि**: POST
- **विवरण**: उपयोगकर्ता को प्रमाणित करता है और एक सत्र बनाता है। विफल प्रयासों के बाद खाता लॉक करने और पासवर्ड बदलने की आवश्यकताओं का समर्थन करता है।
- **प्रमाणीकरण**: वैध सत्र और CSRF टोकन की आवश्यकता है (लेकिन कोई लॉग-इन उपयोगकर्ता नहीं)
- **अनुरोध निकाय**:

  ```json
  {
    "username": "admin",
    "password": "password123"
  }
  ```

- **प्रतिक्रिया** (सफलता):

  ```json
  {
    "success": true,
    "user": {
      "id": "user-id",
      "username": "admin",
      "isAdmin": true,
      "mustChangePassword": false
    },
    "keyChanged": false
  }
  ```

- **त्रुटि प्रतिक्रियाएँ**: सभी त्रुटि प्रतिक्रियाओं में `error` (अंग्रेजी संदेश) और `errorCode` (क्लाइंट-साइड अनुवाद के लिए स्थिर (Stable) कोड) शामिल हैं।
  - `400`: उपयोगकर्ता नाम या पासवर्ड गायब है — `errorCode: "REQUIRED_CREDENTIALS"`
  - `401`: अमान्य उपयोगकर्ता नाम या पासवर्ड — `errorCode: "INVALID_CREDENTIALS"`
  - `403`: बहुत अधिक विफल लॉगिन प्रयासों के कारण खाता लॉक हो गया — `errorCode: "ACCOUNT_LOCKED"` (इसमें `lockedUntil`, `minutesRemaining` शामिल हैं)
  - `500`: आंतरिक सर्वर त्रुटि — `errorCode: "INTERNAL_ERROR"`
  - `503`: डेटाबेस तैयार नहीं है — `errorCode: "DATABASE_NOT_READY"`
- **नोट्स**:
  - 5 विफल लॉगिन प्रयासों के बाद खाता 15 मिनट के लिए लॉक हो जाता है
  - विफल लॉगिन प्रयासों को ट्रैक और लॉग किया जाता है
  - सत्र कुकी स्वचालित रूप से प्रतिक्रिया में सेट हो जाती है
  - यदि उपयोगकर्ता के पास `mustChangePassword` फ्लैग सेट है, तो उन्हें पासवर्ड बदलने वाले पृष्ठ पर रीडायरेक्ट किया जाना चाहिए
  - सभी लॉगिन प्रयासों (सफल और विफल) को ऑडिट लॉग में लॉग किया जाता है

### लॉग आउट - `/api/auth/logout` {/* #logout---apiauthlogout */}
- **एंडपॉइंट**: `/api/auth/logout`
- **विधि**: POST
- **विवरण**: वर्तमान उपयोगकर्ता को लॉग आउट करता है और उनके सत्र को नष्ट कर देता है।
- **प्रमाणीकरण**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **प्रतिक्रिया** (सफलता):

  ```json
  {
    "success": true,
    "message": "Logged out successfully",
    "successCode": "LOGGED_OUT"
  }
  ```

- **त्रुटि प्रतिक्रियाएँ**: क्लाइंट-साइड अनुवाद के लिए `error` और `errorCode` शामिल करें।
  - `400`: कोई सक्रिय सत्र नहीं — `errorCode: "NO_ACTIVE_SESSION"`
  - `500`: आंतरिक सर्वर त्रुटि — `errorCode: "INTERNAL_ERROR"`
- **नोट्स**:
  - प्रतिक्रिया में सत्र कुकी को साफ़ कर दिया जाता है
  - लॉग आउट को ऑडिट लॉग में लॉग किया जाता है
  - सत्र को तुरंत अमान्य कर दिया जाता है

### वर्तमान उपयोगकर्ता प्राप्त करें - `/api/auth/me` {/* #get-current-user---apiauthme */}
- **एंडपॉइंट**: `/api/auth/me`
- **विधि**: GET
- **विवरण**: वर्तमान प्रमाणित उपयोगकर्ता जानकारी लौटाता है, या इंगित करता है कि कोई उपयोगकर्ता लॉग इन नहीं है।
- **प्रमाणीकरण**: वैध सत्र की आवश्यकता है (लेकिन किसी लॉग-इन उपयोगकर्ता की आवश्यकता नहीं है)
- **प्रतिक्रिया** (प्रमाणित):

  ```json
  {
    "authenticated": true,
    "user": {
      "id": "user-id",
      "username": "admin",
      "isAdmin": true,
      "mustChangePassword": false
    }
  }
  ```

- **प्रतिक्रिया** (प्रमाणित नहीं):

  ```json
  {
    "authenticated": false,
    "user": null
  }
  ```

- **त्रुटि प्रतिक्रियाएँ**: क्लाइंट-साइड अनुवाद के लिए `error` और `errorCode` शामिल करें।
  - `500`: आंतरिक सर्वर त्रुटि — `errorCode: "INTERNAL_ERROR"`
- **नोट्स**:
  - लॉग-इन उपयोगकर्ता के बिना कॉल किया जा सकता है (`authenticated: false` लौटाता है)
  - पृष्ठ लोड होने पर प्रमाणीकरण स्थिति की जाँच करने के लिए उपयोगी

### पासवर्ड बदलें - `/api/auth/change-password` {/* #change-password---apiauthchange-password */}
- **एंडपॉइंट**: `/api/auth/change-password`
- **विधि**: POST
- **विवरण**: वर्तमान प्रमाणित उपयोगकर्ता के लिए पासवर्ड बदलता है। यदि `mustChangePassword` सेट है, तो वर्तमान पासवर्ड सत्यापन को छोड़ दिया जाता है।
- **प्रमाणीकरण**: वैध सत्र और CSRF टोकन की आवश्यकता है (लॉग-इन उपयोगकर्ता आवश्यक है)
- **अनुरोध निकाय**:

  ```json
  {
    "currentPassword": "old-password",
    "newPassword": "new-secure-password"
  }
  ```

- `currentPassword`: यदि `mustChangePassword` सत्य है तो वैकल्पिक, अन्यथा आवश्यक
  - `newPassword`: आवश्यक, पासवर्ड नीति की आवश्यकताओं को पूरा करना चाहिए
- **प्रतिक्रिया** (सफलता):

  ```json
  {
    "success": true,
    "message": "Password changed successfully",
    "successCode": "PASSWORD_CHANGED"
  }
  ```

- **त्रुटि प्रतिक्रियाएँ**: क्लाइंट-साइड अनुवाद के लिए `error` और `errorCode` शामिल करें। नीति उल्लंघन में `validationErrors` (स्ट्रिंग्स की सरणी) शामिल हो सकती है।
  - `400`: नया पासवर्ड गायब है — `errorCode: "NEW_PASSWORD_REQUIRED"`
  - `400`: पासवर्ड नीति का उल्लंघन — `errorCode: "POLICY_NOT_MET"` (इसमें `validationErrors` शामिल हो सकता है)
  - `400`: नया पासवर्ड वर्तमान पासवर्ड के समान है — `errorCode: "NEW_PASSWORD_SAME_AS_CURRENT"`
  - `401`: वर्तमान पासवर्ड गलत है — `errorCode: "CURRENT_PASSWORD_INCORRECT"`
  - `404`: उपयोगकर्ता नहीं मिला — `errorCode: "USER_NOT_FOUND"`
  - `500`: आंतरिक सर्वर त्रुटि — `errorCode: "INTERNAL_ERROR"`
- **नोट्स**:
  - नया पासवर्ड पासवर्ड नीति की आवश्यकताओं (लंबाई, जटिलता, आदि) को पूरा करना चाहिए
  - यदि `mustChangePassword` फ्लैग सेट है, तो वर्तमान पासवर्ड सत्यापन को छोड़ दिया जाता है
  - सफल पासवर्ड परिवर्तन के बाद, `mustChangePassword` फ्लैग को साफ़ कर दिया जाता है
  - पासवर्ड परिवर्तनों को ऑडिट लॉग में लॉग किया जाता है
  - नया पासवर्ड वर्तमान पासवर्ड से अलग होना चाहिए

### एडमिन पासवर्ड बदलना आवश्यक है की जाँच करें - `/api/auth/admin-must-change-password` {/* #check-admin-must-change-password---apiauthadmin-must-change-password */}
- **एंडपॉइंट**: `/api/auth/admin-must-change-password`
- **विधि**: GET
- **विवरण**: जाँचता है कि क्या एडमिन उपयोगकर्ता को अपना पासवर्ड बदलना आवश्यक है। यह एंडपॉइंट सार्वजनिक है (कोई प्रमाणीकरण आवश्यक नहीं है) क्योंकि यह केवल एक बूलियन फ्लैग लौटाता है।
- **Response**:

  ```json
  {
    "mustChangePassword": false
  }
  ```

- **Error Responses**:
  - `500`: आंतरिक सर्वर त्रुटि (डेटाबेस समस्या होने पर टिप न दिखाने के लिए `mustChangePassword: false` लौटाता है)
- **Notes**:
  - सार्वजनिक एंडपॉइंट, किसी प्रमाणीकरण की आवश्यकता नहीं
  - यदि एडमिन उपयोगकर्ता मौजूद नहीं है तो `false` लौटाता है
  - यह निर्धारित करने के लिए उपयोग किया जाता है कि क्या पासवर्ड परिवर्तन टिप दिखाई जानी चाहिए
  - त्रुटि होने पर, डेटाबेस समस्या होने पर टिप न दिखाने के लिए `false` लौटाता है

### पासवर्ड नीति प्राप्त करें - `/api/auth/password-policy` {/* #get-password-policy---apiauthpassword-policy */}
- **Endpoint**: `/api/auth/password-policy`
- **Method**: GET
- **Description**: वर्तमान पासवर्ड नीति कॉन्फ़िगरेशन लौटाता है। यह एंडपॉइंट सार्वजनिक है (किसी प्रमाणीकरण की आवश्यकता नहीं है) क्योंकि यह फ्रंटएंड सत्यापन के लिए आवश्यक है।
- **Response**:

  ```json
  {
    "minLength": 8,
    "requireUppercase": true,
    "requireLowercase": true,
    "requireNumbers": true,
    "requireSpecialChars": false
  }
  ```

- **Error Responses**: क्लाइंट-साइड अनुवाद के लिए `error` और `errorCode` शामिल करें।
  - `500`: पासवर्ड नीति प्राप्त करने में विफल — `errorCode: "POLICY_RETRIEVE_FAILED"`
- **Notes**:
  - सार्वजनिक एंडपॉइंट, किसी प्रमाणीकरण की आवश्यकता नहीं
  - फ्रंटएंड घटकों द्वारा पासवर्ड आवश्यकताओं को प्रदर्शित करने और सबमिशन से पहले पासवर्ड को मान्य करने के लिए उपयोग किया जाता है
  - नीति को पर्यावरण चर (`PWD_ENFORCE`, `PWD_MIN_LEN`) के माध्यम से कॉन्फ़िगर किया गया है
  - डिफ़ॉल्ट पासवर्ड जाँच (डिफ़ॉल्ट एडमिन पासवर्ड के उपयोग को रोकना) नीति सेटिंग्स की परवाह किए बिना हमेशा लागू की जाती है

### Auth API त्रुटि और सफलता कोड (i18n) {/* #auth-api-error-and-success-codes-i18n */}

Auth एंडपॉइंट्स मानव-पठनीय `error` या `message` फ़ील्ड के अलावा एक स्थिर `errorCode` (और, सफलता पर, `successCode`) लौटाते हैं। `error` और `message` मान अंग्रेज़ी में हैं। क्लाइंट्स को स्थानीयकृत स्ट्रिंग्स खोजने के लिए कोड का उपयोग करना चाहिए ताकि UI उपयोगकर्ता की चयनित भाषा में संदेश प्रदर्शित करे।

| Endpoint | Success code | Error codes |
|----------|--------------|-------------|
| `/api/auth/login` | — | `REQUIRED_CREDENTIALS`, `INVALID_CREDENTIALS`, `ACCOUNT_LOCKED`, `DATABASE_NOT_READY`, `INTERNAL_ERROR` |
| `/api/auth/logout` | `LOGGED_OUT` | `NO_ACTIVE_SESSION`, `INTERNAL_ERROR` |
| `/api/auth/me` | — | `INTERNAL_ERROR` |
| `/api/auth/change-password` | `PASSWORD_CHANGED` | `NEW_PASSWORD_REQUIRED`, `POLICY_NOT_MET`, `USER_NOT_FOUND`, `CURRENT_PASSWORD_INCORRECT`, `NEW_PASSWORD_SAME_AS_CURRENT`, `INTERNAL_ERROR` |
| `/api/auth/password-policy` | — | `POLICY_RETRIEVE_FAILED` |

### Error Responses {/* #error-responses */}
- `401 Unauthorized`: अमान्य या अनुपस्थित सत्र, समाप्त सत्र, या CSRF टोकन सत्यापन विफल रहा
- `403 Forbidden`: CSRF टोकन सत्यापन विफल रहा या ऑपरेशन की अनुमति नहीं है

:::caution
 **duplistatus** सर्वर को सार्वजनिक इंटरनेट पर उजागर न करें। इसे एक सुरक्षित नेटवर्क में उपयोग करें 
(उदाहरण के लिए, फ़ायरवॉल द्वारा सुरक्षित स्थानीय LAN)।

उचित सुरक्षा उपायों के बिना **duplistatus** इंटरफ़ेस को सार्वजनिक
 इंटरनेट पर उजागर करने से अनधिकृत पहुँच हो सकती है।
:::
