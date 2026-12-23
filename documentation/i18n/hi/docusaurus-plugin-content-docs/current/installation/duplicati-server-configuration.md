# duplicati सर्वर कॉन्फ़िगरेशन (आवश्यक) {/* #duplicati-server-configuration-required */}

इस एप्लिकेशन के ठीक से काम करने के लिए, आपके प्रत्येक duplicati सर्वर को प्रत्येक बैकअप रन के लिए **duplistatus** सर्वर पर HTTP रिपोर्ट भेजने के लिए कॉन्फ़िगर किया जाना आवश्यक है।

प्रशासक इस कॉन्फ़िगरेशन को **duplistatus** से लागू कर सकते हैं: **सेटिंग्स → सर्वर** खोलें, [नया सर्वर सेट अप करें](../user-guide/settings/server-settings.md#set-up-new-server) पर क्लिक करें, Duplicati का होस्टनाम, पोर्ट और पासवर्ड दर्ज करें, **duplistatus** URL की पुष्टि करें, और यदि आप चाहते हैं कि मौजूदा इतिहास तुरंत आयात हो जाए तो **बैकअप लॉग अभी एकत्र करें** को चालू रखें। **duplistatus** Duplicati से कनेक्ट होता है, उस Duplicati संस्करण के लिए रिपोर्टिंग विकल्प लिखता है, और सर्वर को पंजीकृत करता है। आप उसकी रिपोर्टिंग सेटिंग्स अपडेट करने के लिए पहले से पंजीकृत सर्वर का चयन भी कर सकते हैं।

duplicati को स्वयं कॉन्फ़िगर करने के लिए, इस कॉन्फ़िगरेशन को अपने प्रत्येक duplicati सर्वर पर लागू करें:

1. **बैकअप परिणाम रिपोर्टिंग कॉन्फ़िगर करें:** duplicati कॉन्फ़िगरेशन पृष्ठ पर, **सेटिंग्स** चुनें और, **डिफ़ॉल्ट** विकल्प अनुभाग में, निम्नलिखित विकल्प शामिल करें।

![duplicati कॉन्फ़िगरेशन](/img/duplicati-options.png)

`my.local.server` को उस होस्टनाम या IP पता से बदलें जिसका उपयोग duplicati सर्वर **duplistatus** तक पहुँचने के लिए करता है। यदि दोनों एक ही मशीन पर चलते हैं, तो [duplicati और duplistatus एक ही होस्ट पर](#duplicati-and-duplistatus-on-the-same-host) देखें।

विकल्प संदर्भ के लिए duplicati का [HTTP सूचनाएं](https://docs.duplicati.com/monitoring-and-notifications/sending-reports-via-email/sending-http-notifications) दस्तावेज़ देखें।

### अनुशंसित विकल्प (duplicati 2.0.9.106 और बाद के संस्करण) {/* #recommended-options-duplicati-209106-and-later */}

`--send-http-json-urls` पहले से ही JSON भेजता है, इसलिए `--send-http-result-output-format=Json` आवश्यक नहीं है (और इन URL के लिए इसे अनदेखा कर दिया जाता है)।

| उन्नत विकल्प              | मान                                    |
    | ---------------------------- | ---------------------------------------- |
    | `send-http-json-urls`        | `http://my.local.server:9666/api/upload` (जब API कुंजियाँ आवश्यक हों तो `?api_key=` जोड़ें) |
    | `send-http-log-level`            | `Information`                            |
    | `send-http-max-log-lines`        | `500`                                    |
    | `allow-paths-in-log-messages` | `true`                                  |

वैकल्पिक रूप से, आप **Edit as text** पर क्लिक कर सकते हैं और नीचे दी गई पंक्तियों को कॉपी करें, `my.local.server` को अपने वास्तविक सर्वर पता से बदलें।

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload
--send-http-log-level=Information
--send-http-max-log-lines=500
--allow-paths-in-log-messages=true
```

जब [API कुंजियाँ](../user-guide/settings/api-keys-settings.md) आवश्यक हों, तो URL में अपलोड-स्कोप कुंजी जोड़ें:

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload?api_key=YOUR_UPLOAD_KEY
```

duplicati कस्टम HTTP हेडर सेट नहीं कर सकता है। क्वेरी पैरामीटर कुंजी भेजने का समर्थित तरीका है। रिवर्स-प्रॉक्सी एक्सेस लॉग में गुप्त जानकारी होगी, इसलिए उन लॉग को पढ़ने वालों को प्रतिबंधित करें।

`--send-http-max-log-lines=500` JSON रिपोर्ट को डिफ़ॉल्ट 5 MB अपलोड आकार सीमा से काफी नीचे रखता है। `--send-http-max-log-lines=0` (असीमित) उस सीमा से अधिक हो सकता है और HTTP 413 लौटा सकता है। यदि आपको बड़ी रिपोर्ट की आवश्यकता है, तो सेटिंग्स → API कुंजियाँ में सीमा बढ़ाएँ।

### पुराने duplicati संस्करण {/* #older-duplicati-versions */}

यदि आपका duplicati सर्वर 2.0.9.106 से पुराना है, तो लेगेसी URL विकल्प का उपयोग करें और परिणाम प्रारूप को JSON पर सेट करें:

| उन्नत विकल्प                  | मान                                    |
    | -------------------------------- | ---------------------------------------- |
    | `send-http-url`                  | `http://my.local.server:9666/api/upload` |
    | `send-http-result-output-format` | `Json`                                   |
    | `send-http-log-level`            | `Information`                            |
    | `send-http-max-log-lines`        | `500`                                    |

```bash
--send-http-url=http://my.local.server:9666/api/upload
--send-http-result-output-format=Json
--send-http-log-level=Information
--send-http-max-log-lines=500
```

### लॉग लाइनें और उपलब्ध संस्करण {/* #log-lines-and-available-versions */}

**Duplicati द्वारा भेजे गए संदेशों पर महत्वपूर्ण नोट्स:**

- यदि आप `--send-http-log-level=Information` को छोड़ देते हैं, तो **duplistatus** पर कोई लॉग संदेश नहीं भेजा जाएगा, केवल सांख्यिकी भेजी जाएगी। यह उपलब्ध संस्करण **list** को काम करने से रोकेगा।
- duplicati का डिफ़ॉल्ट `--send-http-max-log-lines=100` है। अनुशंसित मान `500` है। duplicati **first** N लॉग पंक्तियों को रखता है। उपलब्ध संस्करण सूची (`Backups to consider`) के लिए उपयोग की जाने वाली पंक्तियाँ आमतौर पर उन पहली सैकड़ों पंक्तियों में होती हैं; `100` अक्सर बहुत कम होता है।
- `--send-http-max-log-lines=0` का अर्थ है असीमित। इसका उपयोग केवल तभी करें जब संस्करण सूची अभी भी गायब है और आप [Duplicati Monitoring](https://www.duplicati-monitoring.com/) पर रिपोर्ट **not** भी नहीं भेज रहे हैं। असीमित लॉग उस सेवा को बड़े जॉब्स पर HTTP 500 लौटाने के लिए मजबूर कर सकते हैं।
- उपलब्ध संस्करणों की **count** अभी भी JSON सांख्यिकी (`BackupListCount`) से आती है, भले ही विस्तृत टाइमस्टैम्प सूची गायब हो। यदि सूची आइकन ग्रे है, तो सीमा बढ़ाएँ (या केवल **duplistatus** पर रिपोर्ट करते समय `0` का उपयोग करें)।
- Duplicati 2.4.1.0 और बाद के संस्करणों पर, `--allow-paths-in-log-messages=true` सेट करें। इसके बिना, Duplicati `Backups to consider` में प्रतिधारण तिथियों को `-redacted-` से बदल देता है, और उपलब्ध संस्करणों की **सूची** खाली रहती है। यह विकल्प HTTP रिपोर्ट में चेतावनी और त्रुटियों से स्थानीय फ़ाइल पथों को भी शामिल करता है। `--reduced-reporting` को अनसेट छोड़ दें, क्योंकि वह विकल्प संदेश टेक्स्ट को हटा देता है। `--http-report-status-allow-paths-in-log-messages` केवल लाइव स्थिति रिपोर्टर पर लागू होता है और परिणाम JSON को अपरिवर्तित छोड़ देता है। देखें [Version list empty after Duplicati 2.4.1.0](../user-guide/troubleshooting.md#version-list-empty-after-duplicati-2410)।

:::tip
**duplistatus** सर्वर को कॉन्फ़िगर करने के बाद, [Collect Backup Logs](../user-guide/collect-backup-logs.md) का उपयोग करके अपने सभी Duplicati सर्वरों के लिए बैकअप लॉग एकत्र करें।
:::

### duplistatus और Duplicati Monitoring को रिपोर्ट करना {/* #reporting-to-duplistatus-and-duplicati-monitoring */}

आप **same** duplicati सर्वर से **duplistatus** और [Duplicati Monitoring](https://www.duplicati-monitoring.com/) पर एक ही समय में रिपोर्ट भेज सकते हैं। **duplistatus** को JSON प्राप्त होना चाहिए। Duplicati Monitoring फॉर्म-एन्कोडेड रिपोर्ट की अपेक्षा करता है। `--send-http-form-urls` को `/api/upload` पर पॉइंट न करें।

उस Duplicati सर्वर पर, डिफ़ॉल्ट विकल्प (Default Options) को इस प्रकार सेट करें:

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload
--send-http-form-urls=https://www.duplicati-monitoring.com/log/<your-endpoint>
--send-http-log-level=Information
--send-http-max-log-lines=500
--allow-paths-in-log-messages=true
```

`<your-endpoint>` को अपने Duplicati Monitoring खाते के URL से बदलें।

- इन समर्पित विकल्पों को प्राथमिकता दें। जब तक आपको लेगेसी विकल्प की आवश्यकता न हो, तब तक `--send-http-url` को समान गंतव्यों पर पॉइंट न रखें।
- `--send-http-log-level` और `--send-http-max-log-lines` **प्रत्येक** HTTP लक्ष्य पर लागू होते हैं। आप **duplistatus** को पूर्ण लॉग और Duplicati Monitoring को संक्षिप्त रिपोर्ट नहीं भेज सकते।
- `500` का उपयोग करें, `0` का नहीं। यदि Duplicati Monitoring अभी भी बड़े जॉब्स पर HTTP 500 लौटाता है, तो सीमा को और कम करें (या `Information` को छोड़ दें) यह जानते हुए कि संस्करण **सूची** गायब हो सकती है। यदि सूची गायब है लेकिन मॉनिटरिंग ठीक है, तो सीमा बढ़ाएं। वैकल्पिक रूप से, उन जॉब्स के लिए केवल **duplistatus** को रिपोर्ट करें।

:::caution
यदि कोई HTTP लक्ष्य विफल हो जाता है (आउटेज या HTTP 500), तो Duplicati शेष रिपोर्ट नहीं भेज सकता है। फॉर्म URL पहले भेजे जाते हैं, फिर JSON URL। इसलिए Duplicati Monitoring से आउटेज या 500, **duplistatus** को JSON रिपोर्ट को ब्लॉक कर सकता है।
:::

[Collect Backup Logs](../user-guide/collect-backup-logs.md) HTTP रिपोर्टिंग पर निर्भर नहीं करता है। इसका उपयोग उस रन को बैकफ़िल करने के लिए करें जो प्राप्त नहीं हुआ था।

### एक ही होस्ट पर Duplicati और duplistatus {/* #duplicati-and-duplistatus-on-the-same-host */}

अपलोड URL आपके ब्राउज़र से नहीं, बल्कि **Duplicati प्रक्रिया से** पहुंच योग्य होना चाहिए।

- **होस्ट पर Duplicati, पोर्ट `9666` के साथ Docker में duplistatus प्रकाशित:** `http://127.0.0.1:9666/api/upload` (या होस्ट LAN IP)।
- **साझा नेटवर्क पर Docker में दोनों:** `http://duplistatus:9666/api/upload` (Compose सेवा या कंटेनर नाम)। Duplicati कंटेनर के अंदर `localhost` वह कंटेनर है, **duplistatus** नहीं।
- **एक ही होस्ट पर HTTPS रिवर्स प्रॉक्सी:** [Security Configuration](security-configuration.md) के अनुसार सार्वजनिक HTTPS URL का उपयोग करें।

Collect Backup Logs विपरीत दिशा है: **duplistatus** कंटेनर से, `localhost:8200` होस्ट पर Duplicati नहीं है। होस्ट IP, `host.docker.internal` (Docker Desktop, या आपके द्वारा कॉन्फ़िगर किया गया एक अतिरिक्त होस्ट), या Duplicati कंटेनर नाम का उपयोग करें।

2. **वैकल्पिक - रिमोट UI एक्सेस की अनुमति दें:** यदि आप सीधे **duplistatus** डैशबोर्ड लिंक से duplicati वेब इंटरफ़ेस तक पहुँचना चाहते हैं, तो [Duplicati's UI](https://docs.duplicati.com/getting-started/set-up-a-backup-in-the-ui) में लॉग इन करें, **सेटिंग्स** चुनें, और रिमोट एक्सेस की अनुमति दें, जिसमें होस्टनाम की एक सूची शामिल हो (या `*` का उपयोग करें)। यदि आप इसे छोड़ देते हैं, तो भी **duplistatus** को बैकअप रिपोर्ट प्राप्त होती रहेगी, लेकिन duplicati UI के सीधे लिंक काम नहीं करेंगे।

:::info
यदि आप duplicati में रिमोट एक्सेस सक्षम नहीं करते हैं, तो **duplistatus** में __Duplicati UI__ तक पहुँचने के लिए लिंक काम नहीं करेंगे।
:::

![duplicati सेटिंग्स](/img/duplicati-settings.png)

:::caution
रिमोट एक्सेस केवल तभी सक्षम करें यदि आपका duplicati सर्वर एक सुरक्षित नेटवर्क (जैसे, VPN, निजी LAN, या फ़ायरवॉल नियम) द्वारा सुरक्षित हो। उचित सुरक्षा उपायों के बिना duplicati इंटरफ़ेस को सार्वजनिक इंटरनेट पर उजागर करने से अनधिकृत एक्सेस हो सकता है।

अपने सर्वर को अपने स्थानीय नेटवर्क के बाहर से सुरक्षित रूप से एक्सेस करने के लिए Tailscale, Headscale, NetBird, ZeroTier, Nebula, Twingate, Pritunl, Cloudflare Access, Wireguard या समान समाधानों का उपयोग करने की अनुशंसा की जाती है।
:::
