# सूचना सिस्टम {/* #notification-system */}

## टेस्ट सूचना - `/api/notifications/test` {/* #test-notification---apinotificationstest */}
- **Endpoint**: `/api/notifications/test`
- **Method**: POST
- **Description**: सूचना कॉन्फ़िगरेशन को सत्यापित करने के लिए टेस्ट सूचनाएं (साधारण, टेम्पलेट-आधारित, या ईमेल) भेजें।
- **Authentication**: एडमिनिस्ट्रेटर सत्र और CSRF टोकन की आवश्यकता है
- **Request Body**:
  साधारण परीक्षण के लिए:

    ```json
    {
      "type": "simple",
      "ntfyConfig": {
        "url": "https://ntfy.sh",
        "topic": "test-topic",
        "accessToken": "optional-access-token"
      }
    }
    ```

टेम्पलेट परीक्षण के लिए:

    ```json
    {
      "type": "template",
      "ntfyConfig": {
        "url": "https://ntfy.sh",
        "topic": "test-topic",
        "accessToken": "optional-access-token"
      },
      "template": {
        "title": "Test Title",
        "message": "Test message with {variable}",
        "priority": "default",
        "tags": "test"
      }
    }
    ```

ईमेल परीक्षण के लिए:

    ```json
    {
      "type": "email"
    }
    ```

- **Response**:
  साधारण परीक्षण के लिए:

  ```json
  {
    "message": "Test notification sent successfully"
  }
  ```

टेम्पलेट परीक्षण के लिए:

  ```json
  {
    "success": true,
    "message": "Test notifications sent successfully via NTFY and Email",
    "channels": ["NTFY", "Email"]
  }
  ```

ईमेल परीक्षण के लिए:

  ```json
  {
    "message": "Test email sent successfully"
  }
  ```

टेस्ट ईमेल सामग्री निम्नलिखित प्रदर्शित करती है:
  - SMTP सर्वर होस्टनाम और पोर्ट
  - कनेक्शन का प्रकार (Plain SMTP, STARTTLS, या Direct SSL/TLS)
  - SMTP प्रमाणीकरण आवश्यकता स्थिति
  - SMTP उपयोगकर्ता नाम (केवल तब दिखाया जाता है जब प्रमाणीकरण आवश्यक हो)
  - प्राप्तकर्ता ईमेल पता
  - ईमेल के लिए उपयोग किया गया प्रेषक का पता और प्रेषक का नाम
  - परीक्षण टाइमस्टैम्प
- **Error Responses**:
  - `401`: अनधिकृत - अमान्य सत्र या CSRF टोकन
  - `400`: NTFY कॉन्फ़िगरेशन आवश्यक है, अमान्य कॉन्फ़िगरेशन, या ईमेल कॉन्फ़िगर नहीं है
  - `500`: टेस्ट सूचना भेजने में विफल, त्रुटि विवरण के साथ
- **Notes**:
  - साधारण टेस्ट संदेश, टेम्पलेट-आधारित सूचनाएं, और ईमेल परीक्षणों का समर्थन करता है
  - टेम्पलेट परीक्षण टेम्पलेट वेरिएबल्स को बदलने के लिए नमूना डेटा का उपयोग करता है
  - टेस्ट संदेश में टाइमस्टैम्प शामिल करता है
  - NTFY परीक्षण संग्रहीत NTFY कॉन्फ़िगरेशन का उपयोग करते हैं; क्लाइंट द्वारा प्रदान किए गए NTFY URL का उपयोग नहीं किया जाता है
  - संग्रहीत होने पर प्रमाणीकरण के लिए `accessToken` फ़ील्ड का उपयोग करता है
  - टेम्पलेट परीक्षणों के लिए, NTFY और ईमेल दोनों पर सूचनाएं भेजता है (यदि कॉन्फ़िगर किया गया हो)
  - ईमेल परीक्षणों के लिए SMTP कॉन्फ़िगरेशन सेट अप होना आवश्यक है
  - टेस्ट ईमेल एंडपॉइंट SMTP कॉन्फ़िगरेशन पढ़ने से पहले रिक्वेस्ट कैश को साफ़ करता है, यह सुनिश्चित करते हुए कि बाहरी स्क्रिप्ट कॉन्फ़िगरेशन को अपडेट कर सकती हैं और यह तुरंत टेस्ट ईमेल में दिखाई देता है
  - टेम्पलेट परीक्षण और दैनिक सारांश (Daily Summary) सेंड-नाउ प्रति-बैकअप दमन (suppression) को बायपास करते हैं

## सूचना टेम्पलेट का पूर्वावलोकन - `/api/notifications/preview` {/* #preview-notification-template---apinotificationspreview */}
- **Endpoint**: `/api/notifications/preview`
- **Method**: POST
- **Description**: बिना भेजे प्रोडक्शन मार्कडाउन रेंडरर के साथ एक सूचना टेम्पलेट को रेंडर करता है। बॉडी में `kind` (`success`, `warning`, `overdueBackup`, या `dailySummaryEmail`) और संपादित किया जा रहा टेम्पलेट शामिल है। दैनिक सारांश (Daily Summary) पूर्वावलोकन वर्तमान वास्तविक स्नैपशॉट का उपयोग करते हैं; अन्य प्रकार नियतात्मक नमूना मानों का उपयोग करते हैं। ईमेल HTML एक सैंडबॉक्स्ड iframe के लिए अभिप्रेत है। सफलता, चेतावनी/त्रुटि, और अतिदेय (Overdue) भी NTFY पेलोड (`ntfyMessage`) लौटाते हैं; कोई भी GFM टेबल हेडर हटा दिया जाता है और बॉडी पंक्तियाँ सादा टेक्स्ट होती हैं।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है

## अतिदेय (Overdue) बैकअप की जाँच करें - `/api/notifications/check-overdue` {/* #check-overdue-backups---apinotificationscheck-overdue */}
- **Endpoint**: `/api/notifications/check-overdue`
- **Method**: POST
- **Description**: मैन्युअल रूप से अतिदेय बैकअप जाँच को ट्रिगर करता है और सूचनाएं भेजता है।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Response**:

  ```json
  {
    "message": "Overdue backup check completed",
    "statistics": {
      "totalBackupConfigs": 5,
      "checkedBackups": 5,
      "overdueBackupsFound": 2,
      "notificationsSent": 2
    }
  }
  ```

- **Error Responses**:
  - `500`: अतिदेय (Overdue) बैकअप की जाँच करने में विफल
- **Notes**:
  - मैन्युअल रूप से अतिदेय बैकअप जाँच को ट्रिगर करता है
  - जाँच प्रक्रिया के बारे में सांख्यिकी लौटाता है
  - पाए गए अतिदेय (Overdue) बैकअप के लिए सूचनाएं भेजता है

## सूचना चैनल अलर्ट - `/api/notification-channel-alerts` {/* #notification-channel-alerts---apinotification-channel-alerts */}

- **Endpoint**: `/api/notification-channel-alerts`
- **Method**: GET, POST
- **Description**: साइन-इन किए गए एडमिनिस्ट्रेटर के लिए खुली ईमेल और NTFY डिलीवरी विफलताएं सूचीबद्ध करता है, या जब तक कोई नई विफलता लॉग नहीं हो जाती, तब तक सूचीबद्ध चैनलों को साफ़ करता है।
- **Authentication**: एडमिनिस्ट्रेटर सत्र की आवश्यकता है। POST के लिए `X-CSRF-Token` हेडर में CSRF टोकन की भी आवश्यकता होती है।
- **Request Body** (POST):

  ```json
  {
    "channels": ["email", "ntfy"]
  }
  ```

`channels` में `email` और `ntfy` में से एक या दोनों होने चाहिए।
- **Response**:

  ```json
  {
    "alerts": [
      {
        "channel": "email",
        "error": "SMTP authentication failed",
        "latestTimestamp": "2026-09-23 22:10:00",
        "failureCount": 3,
        "settingsTab": "email",
        "host": "smtp.gmail.com"
      }
    ]
  }
  ```

प्रत्येक अलर्ट में `channel`, `error` (अधिकतम 500 वर्ण), `latestTimestamp`, `failureCount`, और `settingsTab` (`email` या `ntfy`) शामिल हैं। ईमेल सूचनाएं में `host` शामिल हो सकते हैं। NTFY सूचनाएं में `topic` शामिल हो सकते हैं।
- **Error Responses**:
  - `400` `INVALID_CONFIGURATION`: POST बॉडी गायब है, या `channels` खाली है या इसमें कोई अज्ञात मान है
  - `500` `INTERNAL_ERROR`: अलर्ट को पढ़ने या साफ़ करें में विफलता
- **Notes**:
  - GET उन चैनलों को लौटाता है जो इस व्यवस्थापक के लिए अभी भी विफल हो रहे हैं
  - POST वर्तमान में खुले प्रत्येक सूचीबद्ध चैनल के लिए प्रति-व्यवस्थापक साफ़ करें रिकॉर्ड करता है, फिर शेष अलर्ट लौटाता है
  - बाद की विफलता चैनल को फिर से दिखाती है, तब भी जब त्रुटि पाठ अपरिवर्तित हो
  - उस चैनल के लिए बाद की सफल डिलीवरी उसे छिपाए रखती है
  - साफ़ करें मार्कर कॉन्फ़िगरेशन में संग्रहीत होता है और इसमें गुप्त जानकारी शामिल नहीं होती है

## अतिदेय बैकअप टाइमस्टैम्प साफ़ करें - `/api/notifications/clear-overdue-timestamps` {/* #clear-overdue-timestamps---apinotificationsclear-overdue-timestamps */}
- **Endpoint**: `/api/notifications/clear-overdue-timestamps`
- **Method**: POST
- **Description**: सभी अतिदेय बैकअप सूचनाएं टाइमस्टैम्प को साफ़ करें, जिससे सूचनाएं फिर से भेजी जा सकें।
- **Authentication**: वैध सत्र और CSRF टोकन की आवश्यकता है
- **Response**:

  ```json
  {
    "message": "Overdue backup notification timestamps cleared successfully"
  }
  ```

- **Error Responses**:
  - `500`: अतिदेय बैकअप टाइमस्टैम्प को साफ़ करें में विफलता
- **Notes**:
  - सभी अतिदेय बैकअप सूचनाएं टाइमस्टैम्प को साफ़ करें
  - सूचनाएं को फिर से भेजने की अनुमति देता है
  - सूचनाएं सिस्टम के परीक्षण के लिए उपयोगी
