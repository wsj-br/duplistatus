# अवलोकन {/* #overview */}

सेटिंग्स पृष्ठ **duplistatus** के सभी पहलुओं को कॉन्फ़िगर करने के लिए एक एकीकृत इंटरफ़ेस प्रदान करता है। आप [एप्लिकेशन टूलबार](../overview.md#application-toolbar) में <IconButton icon="lucide:settings" /> **सेटिंग्स** बटन पर क्लिक करके इसे एक्सेस कर सकते हैं। ध्यान दें कि सामान्य उपयोगकर्ता प्रशासकों की तुलना में कम विकल्पों वाला एक सरलीकृत मेनू देखेंगे।

## Administrator View {/* #administrator-view */}

एडमिन को सभी उपलब्ध सेटिंग्स दिखाई देती हैं।

<table>
  <tr>
    <td>
      ![Settings Sidebar - Admin View](../../assets/screen-settings-left-panel-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>सूचनाएं</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">बैकअप सूचनाएं</a>: प्रति-बैकअप अधिसूचना सेटिंग्स कॉन्फ़िगर करें</li>
            <li><a href="backup-monitoring-settings.md">बैकअप मॉनिटरिंग</a>: अतिदेय बैकअप का पता लगाने और अलर्ट कॉन्फ़िगर करें</li>
            <li><a href="daily-summary-settings.md">दैनिक सारांश</a>: वैकल्पिक दैनिक स्नैपशॉट जो डिफ़ॉल्ट प्राप्तकर्ता को ईमेल की जगह लेता है (अतिरिक्त गंतव्य जारी रहेंगे)</li>
            <li><a href="notification-templates.md">टेम्पलेट्स</a>: अधिसूचना संदेश टेम्पलेट्स को कस्टमाइज़ करें</li>
          </ul>
        </li><br/>
        <li>
          <strong>इंटीग्रेशन</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a>: NTFY पुश अधिसूचना सेवा कॉन्फ़िगर करें</li>
            <li><a href="email-settings.md">ईमेल</a>: SMTP ईमेल सूचनाएं कॉन्फ़िगर करें</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">सिस्टम</strong>
          <ul>
            <li><a href="server-settings.md">सर्वर</a>: duplicati सर्वर कॉन्फ़िगरेशन प्रबंधित करें</li>
            <li><a href="server-groups-settings.md">सर्वर समूह</a>: सर्वरों को समूहों के बीच ले जाएं और समूह बैकअप ईमेल प्राप्तकर्ता सेट करें (केवल एडमिन)</li>
            <li><a href="display-settings.md">डिस्प्ले सेटिंग्स</a>: थीम, चार्ट समय सीमा, चार्ट शैली, प्रारूप लोकेल, ऑटो-रिफ्रेश अंतराल, कार्ड सॉर्ट ऑर्डर, समूह-वार कार्ड ऑर्डर, डैशबोर्ड समूह का नाम, और सप्ताह की शुरुआत कॉन्फ़िगर करें</li>
            <li><a href="duplicati-versions.md">duplicati संस्करण</a>: कैश किए गए duplicati रिलीज़ संस्करण देखें और संस्करण जाँच अनुसूची कॉन्फ़िगर करें</li>
            <li><a href="database-maintenance.md">डेटाबेस रखरखाव</a>: डेटाबेस सफाई करें (केवल एडमिन)</li>
            <li><a href="api-keys-settings.md">API कुंजियाँ</a>: स्कोप्ड कुंजियाँ और बाहरी API सुरक्षा प्रबंधित करें (केवल एडमिन)</li>
            <li><a href="ip-allowlist-settings.md">IP अनुमति सूची</a>: एडमिन इंटरफ़ेस और बाहरी APIs को प्रतिबंधित करें (केवल एडमिन)</li>
            <li><a href="user-management-settings.md">उपयोगकर्ता</a>: उपयोगकर्ता खाते प्रबंधित करें (केवल एडमिन)</li>
            <li><a href="audit-logs-viewer.md">ऑडिट लॉग</a>: सिस्टम ऑडिट लॉग देखें</li>
            <li><a href="audit-logs-retention.md">ऑडिट लॉग रिटेंशन</a>: ऑडिट लॉग रिटेंशन कॉन्फ़िगर करें (केवल एडमिन)</li>
            <li><a href="application-logs-settings.md">एप्लिकेशन लॉग</a>: एप्लिकेशन लॉग देखें और निर्यात करें (केवल एडमिन)</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## Non-Administrator View {/* #non-administrator-view */}

सामान्य उपयोगकर्ताओं को सेटिंग्स का एक सीमित सेट दिखाई देता है। उन पृष्ठों में सर्वर के नाम और बैकअप डेटा [Users](user-management-settings.md#server-visibility) से सर्वर अनुदान का पालन करते हैं।

<table>
  <tr>
    <td>
      ![Settings Sidebar - Non-Admin View](../../assets/screen-settings-left-panel-non-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>सूचनाएं</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">बैकअप सूचनाएं</a>: प्रति-बैकअप सूचना सेटिंग्स देखें (केवल-पठनीय)</li>
            <li><a href="backup-monitoring-settings.md">बैकअप मॉनिटरिंग</a>: अतिदेय बैकअप सेटिंग्स देखें (केवल-पठनीय)</li>
            <li><a href="daily-summary-settings.md">दैनिक सारांश</a>: दैनिक सारांश सेटिंग्स देखें (केवल-पठनीय)</li>
            <li><a href="notification-templates.md">टेम्पलेट्स</a>: सूचना टेम्पलेट्स देखें (केवल-पठनीय)</li>
          </ul>
        </li><br/>
        <li>
          <strong>इंटीग्रेशन</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a>: NTFY सेटिंग्स देखें (केवल-पठनीय)</li>
            <li><a href="email-settings.md">ईमेल</a>: ईमेल सेटिंग्स देखें (केवल-पठनीय)</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">सिस्टम</strong>
          <ul>
            <li><a href="server-settings.md">सर्वर</a>: सर्वर कॉन्फ़िगरेशन देखें (केवल-पठनीय)</li>
            <li><a href="display-settings.md">डिस्प्ले</a>: थीम, चार्ट समय सीमा, चार्ट शैली, प्रारूप लोकेल, ऑटो-रिफ्रेश अंतराल, कार्ड सॉर्ट क्रम, और सप्ताह की शुरुआत को कॉन्फ़िगर करें</li>
            <li><a href="duplicati-versions.md">duplicati संस्करण</a>: कैश किए गए duplicati रिलीज़ संस्करण देखें (अनुसूची परिवर्तन केवल एडमिन के लिए हैं)</li>
            <li><a href="audit-logs-viewer.md">ऑडिट लॉग</a>: सिस्टम ऑडिट लॉग देखें (केवल-पठनीय)</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## स्थिति आइकन {/* #status-icons */}

साइडबार **NTFY** और **ईमेल** इंटीग्रेशन सेटिंग्स के बगल में स्थिति आइकन प्रदर्शित करता है:
- <IIcon2 icon="lucide:message-square" color="green"/> <IIcon2 icon="lucide:mail" color="green"/> **हरा आइकन**: आपकी सेटिंग्स मान्य हैं और सही ढंग से कॉन्फ़िगर की गई हैं
- <IIcon2 icon="lucide:message-square" color="yellow"/> <IIcon2 icon="lucide:mail" color="yellow"/> **पीला आइकन**: आपकी सेटिंग्स मान्य नहीं हैं या कॉन्फ़िगर नहीं है

जब कॉन्फ़िगरेशन अमान्य होता है, तो [बैकअप सूचनाएं](backup-notifications-settings.md) टैब में संबंधित चेकबॉक्स ग्रे हो जाएंगे और अक्षम हो जाएंगे। अधिक विवरण के लिए, [NTFY सेटिंग्स](ntfy-settings.md) और [ईमेल सेटिंग्स](email-settings.md) पृष्ठ देखें।

<br/>

:::important
एक हरे आइकन का मतलब यह नहीं है कि सूचनाएं सही ढंग से काम कर रही हैं। उन पर भरोसा करने से पहले यह पुष्टि करने के लिए कि आपकी सूचनाएं काम कर रही हैं, हमेशा उपलब्ध परीक्षण सुविधाओं का उपयोग करें। 
:::

<br/>
