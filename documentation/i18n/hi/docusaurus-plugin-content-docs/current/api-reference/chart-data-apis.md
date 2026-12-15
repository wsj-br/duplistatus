# चार्ट डेटा {/* #chart-data */}

## एग्रीगेटेड चार्ट डेटा प्राप्त करें - `/api/chart-data/aggregated` {/* #get-aggregated-chart-data---apichart-dataaggregated */}
- **Endpoint**: `/api/chart-data/aggregated`
- **Method**: GET
- **Description**: (वैकल्पिक) समय सीमा फ़िल्टरिंग के साथ एग्रीगेटेड चार्ट डेटा पुनर्प्राप्त करता है।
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
  - जब startDate और endDate को छोड़ दिया जाता है, तो अंतिम 3 महीने लौटाए जाते हैं (सबसे विस्तृत डैशबोर्ड चार्ट रेंज)
  - प्रसंस्करण से पहले दिनांक प्रारूप को मान्य करता है
  - सभी सर्वर पर एग्रीगेटेड डेटा लौटाता है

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
