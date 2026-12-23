# सत्र प्रबंधन {/* #session-management */}

## सत्र बनाएं - `/api/session` {/* #create-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: POST
- **Description**: एक अनधिकृत सत्र बनाता है। उपयोगकर्ता को प्रमाणित करने के लिए [लॉगिन फ़्लो](authentication-security.md#session-management) का उपयोग करें।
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
  - 90-दिन की अधिकतम आयु के साथ लेगेसी HTTP-only `session` कुकी सेट करता है
  - उन एंडपॉइंट्स तक पहुंच प्रदान नहीं करता है जिनके लिए साइन-इन किए गए उपयोगकर्ता की आवश्यकता होती है

## सेशन को मान्य करें - `/api/session` {/* #validate-session---apisession */}
- **एंडपॉइंट**: `/api/session`
- **विधि**: GET
- **विवरण**: एक मौजूदा सेशन को मान्य करता है। यह जाँच नहीं करता है कि उपयोगकर्ता साइन इन है या नहीं; उसके लिए `GET /api/auth/me` का उपयोग करें।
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
- **Description**: वर्तमान सत्र को अमान्य करता है। सामान्य खाता लॉग आउट के लिए, [`POST /api/auth/logout`](authentication-security.md#logout---apiauthlogout) का उपयोग करें।
- **Response**:

  ```json
  {
    "message": "Session deleted successfully"
  }
  ```

- **त्रुटि प्रतिक्रियाएं**:
  - `500`: सत्र हटाने में विफल
- **नोट्स**:
  - सर्वर और क्लाइंट से सत्र को हटाता है
  - लेगेसी `session` कुकी को हटाता है

## CSRF टोकन प्राप्त करें - `/api/csrf` {/* #get-csrf-token---apicsrf */}
- **Endpoint**: `/api/csrf`
- **Method**: GET
- **Description**: वर्तमान सत्र के लिए एक CSRF टोकन प्राप्त करता है। यदि कोई सत्र कुकी मौजूद नहीं है, तो यह एंडपॉइंट एक प्री-लॉगिन सत्र बनाता है।
- **Response**:

  ```json
  {
    "token": "csrf-token-string",
    "message": "CSRF token generated successfully"
  }
  ```

- **त्रुटि प्रतिक्रियाएं**:
  - `500`: CSRF टोकन जेनरेट करने में विफल
- **नोट्स**:
  - इसके लिए साइन-इन किए हुए उपयोगकर्ता की आवश्यकता नहीं है
  - टोकन वर्तमान सत्र से जुड़ा होता है। लॉगिन के बाद दूसरा अनुरोध करने पर एक नया सत्र बन जाता है।
  - प्रतिक्रिया `sessionId` सेट करती है; कुकी को रिफ्रेश करने से मौजूदा सत्र की सर्वर-साइड समाप्ति अवधि नहीं बढ़ती है।
