# मॉनिटरिंग और हेल्थ {/* #monitoring--health */}

## हेल्थ जाँच - `/api/health` {/* #health-check---apihealth */}
- **एंडपॉइंट**: `/api/health`
- **विधि**: GET
- **विवरण**: एप्लिकेशन और SQLite कनेक्शन के लिए सस्ता लाइवनेस चेक। Docker `HEALTHCHECK` और एंट्रीपॉइंट वेट लूप localhost पर इस URL का उपयोग करते हैं।
- **प्रतिक्रिया** (स्वस्थ):

  ```json
  {
    "status": "healthy",
    "database": "connected",
    "basicConnection": true,
    "initializationStatus": "complete",
    "initializationComplete": true,
    "connectionHealth": true,
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **प्रतिक्रिया** (क्षीण):

  ```json
  {
    "status": "degraded",
    "database": "unavailable",
    "basicConnection": false,
    "initializationStatus": "complete",
    "initializationComplete": true,
    "connectionHealth": false,
    "connectionHealthError": "Database connection test failed",
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **त्रुटि प्रतिक्रिया** (503):

  ```json
  {
    "status": "unhealthy",
    "error": "Database connection failed",
    "message": "Connection timeout",
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **नोट्स**:
  - जब इनिशियलाइज़ेशन पूरा हो जाता है और `SELECT 1` सफल होता है, तो 200 लौटाता है
  - जब इनिशियलाइज़ेशन या कनेक्शन जाँच विफल हो जाती है, तो 503 लौटाता है
  - तालिका के नाम सूचीबद्ध नहीं करता है और न ही डैशबोर्ड क्वेरी चलाता है
  - कभी नहीं को API कुंजी की आवश्यकता होती है
  - जब IP अनुमति सूची सक्षम होती है, तो क्लाइंट IP को लूपबैक होना चाहिए या एडमिन या बाहरी CIDR सूची में सूचीबद्ध होना चाहिए (अन्यथा `403` `IP_NOT_ALLOWED`)
  - नॉन-लूपबैक क्लाइंट्स रेट-लिमिटेड होते हैं (`429` `PROBE_RATE_LIMITED`, 30/मिनट और 120/घंटा)। लूपबैक (`127.0.0.1`, `::1`) को कभी थ्रॉटल नहीं किया जाता है

## कनेक्टिविटी प्रोब - `/api/ping` {/* #connectivity-probe---apiping */}
- **एंडपॉइंट**: `/api/ping`
- **विधि**: GET
- **विवरण**: डैशबोर्ड कनेक्टिविटी जाँच (हर 30 सेकंड) द्वारा उपयोग किया जाने वाला छोटा `{ "ok": true }` उत्तर।
- **Response**:

  ```json
  {
    "ok": true
  }
  ```

- **नोट्स**:
  - कभी नहीं को API कुंजी या सेशन कुकी की आवश्यकता होती है
  - `/api/health` के समान ही अनुमति सूची यूनियन और लूपबैक नियम
  - नॉन-लूपबैक क्लाइंट्स रेट-लिमिटेड होते हैं (`429` `PROBE_RATE_LIMITED`, 60/मिनट और 600/घंटा)
