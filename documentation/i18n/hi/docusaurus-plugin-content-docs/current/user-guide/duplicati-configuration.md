# duplicati कॉन्फ़िगरेशन {/* #duplicati-configuration */}

[Application Toolbar](overview.md#application-toolbar) पर स्थित <SvgButton svgFilename="duplicati_logo.svg" /> बटन, duplicati सर्वर के वेब इंटरफ़ेस को एक नए टैब में खोलता है।

आप ड्रॉपडाउन सूची से एक सर्वर चुन सकते हैं। यदि आपने पहले ही कोई सर्वर चुन लिया है (उसके कार्ड पर क्लिक करके) या आप उसका विवरण देख रहे हैं, तो यह बटन सीधे उस विशिष्ट सर्वर का duplicati कॉन्फ़िगरेशन खोल देगा।

![duplicati कॉन्फ़िगरेशन](../assets/screen-duplicati-configuration.png)

- सर्वर की सूची **सर्वर का नाम** या **सर्वर उपनाम (सर्वर का नाम)** दिखाएगी।
- सर्वर पते [Settings → Server](settings/server-settings.md) में कॉन्फ़िगर किए जाते हैं।
- जब आप <IconButton icon="lucide:download" height="16" href="collect-backup-logs" /> [बैकअप लॉग एकत्र करें](collect-backup-logs.md) सुविधा का उपयोग करते हैं, तो एप्लिकेशन स्वचालित रूप से सर्वर का URL सहेज लेता है।
- यदि सर्वर का पता कॉन्फ़िगर नहीं किया गया है, तो सर्वर, सर्वर सूची में दिखाई नहीं देंगे।

## पुराने duplicati UI तक पहुँचना {/* #accessing-the-old-duplicati-ui */}

यदि आपको नए duplicati वेब इंटरफ़ेस (`/ngclient/`) के साथ लॉगिन करने में समस्या आती है, तो आप पुराने duplicati UI (`/ngax/`) को एक नए टैब में खोलने के लिए <SvgButton svgFilename="duplicati_logo.svg" /> बटन पर या सर्वर चयन पॉपओवर में किसी भी सर्वर आइटम पर राइट-क्लिक कर सकते हैं।

<br/><br/>

:::note
 सभी उत्पाद नाम, लोगो और ट्रेडमार्क उनके संबंधित स्वामियों की संपत्ति हैं। आइकन और नामों का उपयोग केवल पहचान के उद्देश्यों के लिए किया गया है और यह समर्थन का संकेत नहीं देते हैं।
:::
