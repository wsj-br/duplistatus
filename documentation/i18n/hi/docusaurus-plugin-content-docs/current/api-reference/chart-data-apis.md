# चार्ट डेटा {/* #chart-data */}

## एग्रीगेटेड चार्ट डेटा प्राप्त करें - `/api/chart-data/aggregated` {/* #get-aggregated-chart-data---apichart-dataaggregated */}
- **Endpoint**: `/api/chart-data/aggregated`
- **Method**: GET
- **Description**: साइन-इन किए गए उपयोगकर्ता के लिए दृश्य सर्वर पर एग्रीगेट किया गया चार्ट डेटा पुनर्प्राप्त करता है।
- **Authentication**: एक प्रमाणित सत्र की आवश्यकता है। इस GET के लिए किसी CSRF टोकन की आवश्यकता नहीं है।
- **Query Parameters**:
  - `startDate` (वैकल्पिक): फ़िल्टरिंग के लिए प्रारंभ दिनांक (ISO प्रारूप)
  - `endDate` (वैकल्पिक): फ़िल्टरिंग के लिए अंतिम दिनांक (ISO प्रारूप)
  - `group` (वैकल्पिक): एक सर्वर समूह ID, `ungrouped`, या `all`। इसे छोड़ दें या सभी दृश्य सर्वर को शामिल करने के लिए `all` का उपयोग करें। कोई अनुपस्थित या दुर्गम अनुरोधित समूह एक खाली ऐरे लौटाता है।
- **Response**:

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Error Responses**:
  - `400`: अमान्य तिथि पैरामीटर
  - `401`: अनुपस्थित या अमान्य प्रमाणित सत्र
  - `500`: चार्ट डेटा लाने में सर्वर त्रुटि
- **Notes**:
  - डिफ़ॉल्ट प्रारंभ दिनांक 90 दिन पहले है; डिफ़ॉल्ट अंतिम दिनांक अभी है।
  - `group` पैरामीटर [dashboard data](core-operations.md#get-dashboard-data-consolidated---apidashboard) के समान दृश्यता नियमों का उपयोग करता है।

## सर्वर चार्ट डेटा प्राप्त करें - `/api/chart-data/server/:serverId` {/* #get-server-chart-data---apichart-dataserverserverid */}
- **Endpoint**: `/api/chart-data/server/:serverId`
- **Method**: GET
- **Description**: (वैकल्पिक) समय सीमा फ़िल्टरिंग के साथ किसी विशिष्ट सर्वर के लिए चार्ट डेटा पुनर्प्राप्त करता है।
- **Parameters**:
  - `serverId`: सर्वर पहचानकर्ता
- **Query Parameters**:
  - `startDate` (वैकल्पिक): फ़िल्टरिंग के लिए प्रारंभ दिनांक (ISO प्रारूप)
  - `endDate` (वैकल्पिक): फ़िल्टरिंग के लिए अंतिम दिनांक (ISO प्रारूप)
- **Response**:

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Error Responses**:
  - `400`: अमान्य तिथि पैरामीटर
  - `500`: चार्ट डेटा लाने में सर्वर त्रुटि
- **Notes**:
  - startDate और endDate पैरामीटर के साथ समय सीमा फ़िल्टरिंग का समर्थन करता है
  - प्रसंस्करण से पहले दिनांक प्रारूप को मान्य करता है
  - विशिष्ट सर्वर के लिए चार्ट डेटा लौटाता है

## सर्वर बैकअप चार्ट डेटा प्राप्त करें - `/api/chart-data/server/:serverId/backup/:backupName` {/* #get-server-backup-chart-data---apichart-dataserverserveridbackupbackupname */}
- **Endpoint**: `/api/chart-data/server/:serverId/backup/:backupName`
- **Method**: GET
- **Description**: (वैकल्पिक) समय सीमा फ़िल्टरिंग के साथ किसी विशिष्ट सर्वर और बैकअप के लिए चार्ट डेटा पुनर्प्राप्त करता है।
- **Parameters**:
  - `serverId`: सर्वर पहचानकर्ता
  - `backupName`: बैकअप का नाम (URL एन्कोडेड)
- **Query Parameters**:
  - `startDate` (वैकल्पिक): फ़िल्टरिंग के लिए प्रारंभ दिनांक (ISO प्रारूप)
  - `endDate` (वैकल्पिक): फ़िल्टरिंग के लिए अंतिम दिनांक (ISO प्रारूप)
- **Response**:

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Error Responses**:
  - `400`: अमान्य तिथि पैरामीटर
  - `500`: चार्ट डेटा लाने में सर्वर त्रुटि
- **Notes**:
  - startDate और endDate पैरामीटर के साथ समय सीमा फ़िल्टरिंग का समर्थन करता है
  - प्रसंस्करण से पहले दिनांक प्रारूप को मान्य करता है
  - विशिष्ट सर्वर और बैकअप संयोजन के लिए चार्ट डेटा लौटाता है
  - बैकअप का नाम URL एन्कोडेड होना चाहिए
