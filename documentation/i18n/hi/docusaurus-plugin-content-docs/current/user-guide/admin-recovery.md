# एडमिन खाता रिकवरी {/* #admin-account-recovery */}

जब आप अपना पासवर्ड भूल गए हों या आपके अकाउंट को लॉक कर दिया गया हो, तो **duplistatus** के एडमिन एक्सेस को रिकवर करें। यह गाइड Docker वातावरण में एडमिन रिकवरी स्क्रिप्ट का उपयोग करने के बारे में बताती है।

यदि ब्राउज़र लॉगिन फॉर्म से पहले **Access denied** (HTTP 403) दिखाता है, तो [IP अनुमति सूची](settings/ip-allowlist-settings.md) अनुरोध को ब्लॉक कर रही है। इस स्क्रिप्ट के बजाय [Locked Out by IP Allowlist](troubleshooting.md#locked-out-by-ip-allowlist) का उपयोग करें।

## Docker में स्क्रिप्ट का उपयोग करना {/* #using-the-script-in-docker */}

Dockerfile में `scripts` निर्देशिका और एक सुविधाजनक शेल रैपर शामिल है।

```bash
# Execute inside the running container using the wrapper
docker exec -it duplistatus /app/admin-recovery <username> <new-password>
```

**उदाहरण:**

```bash
docker exec -it duplistatus /app/admin-recovery admin NewPassword123
```

## Troubleshooting {/* #troubleshooting */}

यदि आपको रिकवरी स्क्रिप्ट के साथ समस्याओं का सामना करना पड़ता है:

1. **कंटेनर चल रहा है या नहीं, इसकी पुष्टि करें**: `docker ps` के साथ जाँचें कि कंटेनर चल रहा है
2. **स्क्रिप्ट की उपलब्धता की जाँच करें**: `docker exec -it duplistatus ls -la /app/admin-recovery` के साथ पुष्टि करें कि स्क्रिप्ट कंटेनर में मौजूद है
3. **कंटेनर लॉग की समीक्षा करें**: `docker logs duplistatus` के साथ त्रुटियाँ देखें
4. **उपयोगकर्ता नाम की पुष्टि करें**: सुनिश्चित करें कि डेटाबेस में उपयोगकर्ता नाम मौजूद है
5. **पासवर्ड फॉर्मेट की जाँच करें**: सुनिश्चित करें कि नया पासवर्ड सभी आवश्यकताओं को पूरा करता है

यदि समस्या बनी रहती है, तो अधिक सहायता के लिए [Troubleshooting](troubleshooting.md) गाइड देखें।
