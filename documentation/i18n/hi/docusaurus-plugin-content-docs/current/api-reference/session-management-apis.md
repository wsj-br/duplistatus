# सत्र प्रबंधन {/* #session-management */}

## सत्र बनाएं - `/api/session` {/* #create-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: POST
- **Description**: उपयोगकर्ता के लिए एक नया सत्र बनाता है।
- **Response**:

  ```json
  {
    "sessionId": "session-id-string",
    "message": "Session created successfully"
  }
  ```

- **Error Responses**:
  - `500`: सत्र बनाने में विफल
- **Notes**:
  - 24-घंटे की समाप्ति अवधि के साथ एक नया सत्र बनाता है
  - HTTP-only सत्र कुकी सेट करता है
  - सुरक्षित एंडपॉइंट्स तक पहुँचने के लिए आवश्यक

## सत्र मान्य करें - `/api/session` {/* #validate-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: GET
- **Description**: मौजूदा सत्र को मान्य करता है।
- **Response** (मान्य):

  ```json
  {
    "valid": true,
    "sessionId": "session-id-string"
  }
  ```

- **Response** (अमान्य):

  ```json
  {
    "valid": false,
    "error": "No session cookie"
  }
  ```

- **Error Responses**:
  - `401`: कोई सत्र कुकी या सत्र ID नहीं
  - `500`: सत्र मान्य करने में विफल
- **Notes**:
  - जाँचता है कि क्या सत्र कुकी मौजूद है और मान्य है
  - मान्य होने पर सत्र ID लौटाता है

## सत्र हटाएं - `/api/session` {/* #delete-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: DELETE
- **Description**: वर्तमान सत्र को हटाता है (लॉग आउट)।
- **Response**:

  ```json
  {
    "message": "Session deleted successfully"
  }
  ```

- **Error Responses**:
  - `500`: सत्र हटाने में विफल
- **Notes**:
  - सर्वर और क्लाइंट से सत्र को साफ़ करता है
  - सत्र कुकी को हटाता है

## CSRF टोकन प्राप्त करें - `/api/csrf` {/* #get-csrf-token---apicsrf */}
- **Endpoint**: `/api/csrf`
- **Method**: GET
- **Description**: वर्तमान सत्र के लिए एक CSRF टोकन उत्पन्न करता है।
- **Response**:

  ```json
  {
    "csrfToken": "csrf-token-string",
    "message": "CSRF token generated successfully"
  }
  ```

- **Error Responses**:
  - `401`: कोई सत्र नहीं मिला या सत्र अमान्य/समाप्त हो गया है
  - `500`: CSRF टोकन उत्पन्न करने में विफल
- **Notes**:
  - एक मान्य सत्र की आवश्यकता है
  - सभी स्थिति-परिवर्तनकारी ऑपरेशनों के लिए CSRF टोकन आवश्यक है
  - टोकन वर्तमान सत्र से जुड़ा होता है
