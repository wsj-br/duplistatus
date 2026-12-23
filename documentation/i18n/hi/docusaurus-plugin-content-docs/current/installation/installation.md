# इंस्टॉलेशन गाइड {/* #installation-guide */}

एप्लिकेशन को Docker, [Portainer Stacks](https://docs.portainer.io/user/docker/stacks), या Podman का उपयोग करके डिप्लॉय किया जा सकता है। इंस्टॉलेशन के बाद, आप TIMEZONE को कॉन्फ़िगर करना चाह सकते हैं, जैसा कि [Configure Timezone](./configure-tz.md) में वर्णित है और आपको duplicati सर्वर को **duplistatus** पर बैकअप लॉग भेजने के लिए कॉन्फ़िगर करने की आवश्यकता होगी, जैसा कि [Duplicati Configuration](./duplicati-server-configuration.md) अनुभाग में रेखांकित किया गया है।

## पूर्वापेक्षाएँ {/* #prerequisites */}

सुनिश्चित करें कि आपके पास निम्नलिखित इंस्टॉल हैं:

- Docker Engine - [Debian installation guide](https://docs.docker.com/engine/install/debian/)
- Docker Compose - [Linux installation guide](https://docs.docker.com/compose/install/linux/)
- Portainer (वैकल्पिक) - [Docker installation guide](https://docs.portainer.io/start/install-ce/server/docker/linux)
- Podman (वैकल्पिक) - [Installation guide](http://podman.io/docs/installation#debian)

## प्रमाणीकरण {/* #authentication */}

**duplistatus** संस्करण 0.9.x के बाद से उपयोगकर्ता प्रमाणीकरण की आवश्यकता होती है। पहली बार एप्लिकेशन इंस्टॉल करते समय या पुराने संस्करण से अपग्रेड करते समय एक डिफ़ॉल्ट `admin` खाता स्वचालित रूप से बनाया जाता है: 
    - उपयोगकर्ता नाम: `admin`
    - पासवर्ड: `Duplistatus09`

आप पहली बार लॉगिन करने के बाद [Settings > Users](../user-guide/settings/user-management-settings.md) में अतिरिक्त उपयोगकर्ता खाते बना सकते हैं।

प्रशासक वैकल्पिक रूप से Duplicati और Homepage के लिए [API कुंजियाँ](../user-guide/settings/api-keys-settings.md) की आवश्यकता रख सकते हैं, और [IP allowlists](../user-guide/settings/ip-allowlist-settings.md) के साथ एक्सेस को प्रतिबंधित कर सकते हैं। दोनों डिफ़ॉल्ट रूप से बंद हैं।

::::info[महत्वपूर्ण]
सिस्टम न्यूनतम पासवर्ड लंबाई और जटिलता लागू करता है। इन आवश्यकताओं को `PWD_ENFORCE` और `PWD_MIN_LEN` [environment variables](environment-variables.md) का उपयोग करके समायोजित किया जा सकता है। पर्याप्त जटिलता के बिना या कम लंबाई वाले पासवर्ड का उपयोग सुरक्षा से समझौता कर सकता है। कृपया इन सेटिंग्स का सावधानीपूर्वक उपयोग करें।
::::

### कंटेनर इमेज {/* #container-images */}

आप इनसे इमेज का उपयोग कर सकते हैं:

- **Docker Hub**: `docker.io/wsjbr/duplistatus:latest`
- **GitHub Container Registry**: `ghcr.io/wsj-br/duplistatus:latest`

### विकल्प 1: Docker Compose का उपयोग करना {/* #option-1-using-docker-compose */}

यह स्थानीय डिप्लॉयमेंट के लिए या जब आप कॉन्फ़िगरेशन को कस्टमाइज़ करना चाहते हैं, तो अनुशंसित विधि है। यह अपनी सभी सेटिंग्स के साथ कंटेनर को परिभाषित करने और चलाने के लिए एक `docker compose` फ़ाइल का उपयोग करता है।

```bash	
# download the compose file
wget https://github.com/wsj-br/duplistatus/raw/refs/heads/master/production.yml -O duplistatus.yml
# start the container
docker compose -f duplistatus.yml up -d
```

समय क्षेत्र और संख्या/दिनांक/समय प्रारूप को समायोजित करने के तरीके पर अधिक विवरण के लिए [Timezone](./configure-tz.md) अनुभाग देखें।

### विकल्प 2: Portainer Stacks (Docker Compose) का उपयोग करना {/* #option-2-using-portainer-stacks-docker-compose */}

1. अपने [Portainer](https://docs.portainer.io/user/docker/stacks) सर्वर में "Stacks" पर जाएँ और "Add stack" पर क्लिक करें।
2. अपने स्टैक को नाम दें (उदाहरण के लिए, "duplistatus")।
3. "Build method" को "Web editor" के रूप में चुनें।
4. इसे वेब एडिटर में कॉपी और पेस्ट करें:

```yaml
# duplistatus production compose.yml
services:
  duplistatus:
    image: ghcr.io/wsj-br/duplistatus:latest
    container_name: duplistatus
    restart: unless-stopped
    environment:
      - TZ=Europe/London
      - PWD_ENFORCE=true
      - PWD_MIN_LEN=8
    ports:
      - "9666:9666"
    volumes:
      - duplistatus_data:/app/data
    networks:
      - duplistatus_network

networks:
  duplistatus_network:
    driver: bridge

volumes:
  duplistatus_data:
    name: duplistatus_data
``` 

5. समय क्षेत्र और संख्या/दिनांक/समय प्रारूप को समायोजित करने के तरीके पर अधिक विवरण के लिए [Timezone](./configure-tz.md) अनुभाग देखें।
6. "Deploy the stack" पर क्लिक करें।

### विकल्प 3: Portainer Stacks (GitHub Repository) का उपयोग करना {/* #option-3-using-portainer-stacks-github-repository */}

1. [Portainer](https://docs.portainer.io/user/docker/stacks) में, "Stacks" पर जाएँ और "Add stack" पर क्लिक करें।
2. अपने स्टैक को नाम दें (उदाहरण के लिए, "duplistatus")।
3. "Build method" को "Repository" के रूप में चुनें।
4. रिपॉजिटरी URL दर्ज करें: `https://github.com/wsj-br/duplistatus.git`
5. "Compose path" फ़ील्ड में, दर्ज करें: `production.yml`
6. (वैकल्पिक) "Environment variables" सेक्शन में `TZ`, `LANG`, `PWD_ENFORCE` और `PWD_MIN_LEN` एनवायरनमेंट वेरिएबल्स सेट करें। टाइमज़ोन और संख्या/दिनांक/समय प्रारूप को समायोजित करने के तरीके के बारे में अधिक विवरण के लिए [Timezone](./configure-tz.md) सेक्शन जाँचें। 
6. "Deploy the stack" पर क्लिक करें।

### विकल्प 4: Docker CLI का उपयोग करना {/* #option-4-using-docker-cli */}

```bash
# Create the volume
docker volume create duplistatus_data

# Start the container
docker run -d \
  --name duplistatus \
  -p 9666:9666 \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -v duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest
```

- `duplistatus_data` वॉल्यूम का उपयोग स्थायी स्टोरेज के लिए किया जाता है। कंटेनर इमेज डिफ़ॉल्ट टाइमज़ोन के रूप में `Europe/London` और डिफ़ॉल्ट लोकेल (भाषा) के रूप में `en_GB` का उपयोग करती है।

### विकल्प 5: Podman (CLI) का उपयोग करना `rootless` {/* #option-5-using-podman-cli-rootless */}

बुनियादी सेटअप के लिए, आप DNS कॉन्फ़िगरेशन के बिना कंटेनर शुरू कर सकते हैं:

```bash
mkdir -p ~/duplistatus_data
# Start the container (standalone)
podman run -d \
  --name duplistatus \
  --userns=keep-id \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -p 9666:9666 \
  -v ~/duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest
```

#### Podman कंटेनरों के लिए DNS कॉन्फ़िगर करना {/* #configuring-dns-for-podman-containers */}

यदि आपको कस्टम DNS कॉन्फ़िगरेशन की आवश्यकता है (उदाहरण के लिए, Tailscale MagicDNS, कॉर्पोरेट नेटवर्क, या कस्टम DNS सेटअप के लिए), तो आप मैन्युअल रूप से DNS सर्वर और सर्च डोमेन को कॉन्फ़िगर कर सकते हैं।

**अपनी DNS सेटिंग्स ढूँढना:**

1. **systemd-resolved सिस्टम के लिए** (अधिकांश आधुनिक Linux डिस्ट्रिब्यूशन):

   ```bash
   # Get DNS servers
   resolvectl status | grep "DNS Servers:" | awk '{print "--dns " $3}'
   
   # Get DNS search domains
   resolvectl status | grep "DNS Domain:" | awk '{print "--dns-search " $3}'
   ```

2. **non-systemd सिस्टम के लिए** या फ़ॉलबैक के रूप में:

   ```bash
   cat /run/systemd/resolve/resolv.conf 2>/dev/null || cat /etc/resolv.conf
   ```

`nameserver` (DNS सर्वर के लिए) और `search` (सर्च डोमेन के लिए) से शुरू होने वाली लाइनों को देखें। यदि आप अपनी DNS सेटिंग्स या नेटवर्क सर्च डोमेन के बारे में सुनिश्चित नहीं हैं, तो इस जानकारी के लिए अपने नेटवर्क एडमिनिस्ट्रेटर से संपर्क करें।

**DNS कॉन्फ़िगरेशन के साथ उदाहरण:**

```bash
mkdir -p ~/duplistatus_data
# Start the container with DNS configuration
podman run -d \
  --name duplistatus \
  --userns=keep-id \
  --dns 100.100.100.100 \
  --dns-search example.com \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -p 9666:9666 \
  -v ~/duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest
```

आप कई `--dns` फ़्लैग जोड़कर कई DNS सर्वर निर्दिष्ट कर सकते हैं:

```bash
--dns 8.8.8.8 --dns 1.1.1.1
```

आप कई `--dns-search` फ़्लैग जोड़कर कई सर्च डोमेन निर्दिष्ट कर सकते हैं:

```bash
--dns-search example.com --dns-search internal.local
```

**नोट**: DNS सर्वर कॉन्फ़िगर करते समय IPv6 पतों (जिनमें `:` शामिल हो) और लोकलहोस्ट पतों (जैसे `127.0.0.53`) को छोड़ दें।

टाइमज़ोन और संख्या/दिनांक/समय प्रारूप को समायोजित करने के तरीके के बारे में अधिक विवरण के लिए [Timezone](./configure-tz.md) सेक्शन जाँचें।

### विकल्प 6: Podman Pods का उपयोग करना {/* #option-6-using-podman-pods */}

Podman पॉड्स आपको एक साझा नेटवर्क नेमस्पेस में कई कंटेनर चलाने की अनुमति देते हैं। यह परीक्षण के लिए या जब आपको अन्य कंटेनरों के साथ duplistatus चलाने की आवश्यकता हो, तब उपयोगी होता है।

**बुनियादी पॉड सेटअप:**

```bash
mkdir -p ~/duplistatus_data

# Create the pod
podman pod create --name duplistatus-pod --publish 9666:9666/tcp

# Create the container in the pod
podman create --name duplistatus \
  --pod duplistatus-pod \
  --user root \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -v ~/duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest

# Start the pod
podman pod start duplistatus-pod
```

#### Podman पॉड्स के लिए DNS कॉन्फ़िगर करना {/* #configuring-dns-for-podman-pods */}

पॉड का उपयोग करते समय, DNS कॉन्फ़िगरेशन को कंटेनर स्तर पर नहीं, बल्कि पॉड स्तर पर सेट किया जाना चाहिए।
अपने DNS सर्वर और सर्च डोमेन खोजने के लिए विकल्प 5 में वर्णित समान विधियों का उपयोग करें।

**DNS कॉन्फ़िगरेशन के साथ उदाहरण:**

```bash
mkdir -p ~/duplistatus_data

# Create the pod with DNS configuration
podman pod create --name duplistatus-pod \
  --publish 9666:9666/tcp \
  --dns 100.100.100.100 \
  --dns-search example.com

# Create the container in the pod
podman create --name duplistatus \
  --pod duplistatus-pod \
  --user root \
  -e TZ=Europe/London \
  -e LANG=en_GB \
  -v ~/duplistatus_data:/app/data \
  ghcr.io/wsj-br/duplistatus:latest

# Start the pod
podman pod start duplistatus-pod
```

**पॉड का प्रबंधन:**

```bash
# Stop the pod (stops all containers in the pod)
podman pod stop duplistatus-pod

# Start the pod
podman pod start duplistatus-pod

# Remove the pod and all containers
podman pod rm -f duplistatus-pod
```

## आवश्यक कॉन्फ़िगरेशन {/* #essential-configuration */}

1. अपने [Duplicati सर्वर](duplicati-server-configuration.md) को duplistatus पर बैकअप लॉग संदेश भेजने के लिए कॉन्फ़िगर करें (आवश्यक)। प्रशासक [**नया सर्वर सेट अप करें**](../user-guide/settings/server-settings.md#set-up-new-server) से सेटिंग्स लागू कर सकते हैं। Duplicati 2.0.9.106 और बाद के संस्करणों पर, मैन्युअल विकल्प `--send-http-json-urls` है जैसा कि उस गाइड में वर्णित है।
2. duplistatus में लॉग इन करें – [उपयोगकर्ता गाइड](../user-guide/overview.md#accessing-the-dashboard) में दिए गए निर्देशों को देखें।
3. प्रारंभिक बैकअप लॉग एकत्र करें – **नया सर्वर सेट अप करें** उन्हें तुरंत एकत्र कर सकता है। आप अपने सभी Duplicati सर्वर से ऐतिहासिक बैकअप डेटा के साथ डेटाबेस को पॉप्युलेट करने के लिए [बैकअप लॉग एकत्र करें](../user-guide/collect-backup-logs.md) का भी उपयोग कर सकते हैं। यह प्रत्येक सर्वर के कॉन्फ़िगरेशन के आधार पर बैकअप मॉनिटरिंग अंतराल को भी स्वचालित रूप से अपडेट करता है।
4. सर्वर सेटिंग्स कॉन्फ़िगर करें – अपने डैशबोर्ड को अधिक जानकारीपूर्ण बनाने के लिए [सेटिंग्स → सर्वर](../user-guide/settings/server-settings.md) में सर्वर उपनाम और नोट्स सेट अप करें।
5. NTFY सेटिंग्स कॉन्फ़िगर करें – [Settings → NTFY](../user-guide/settings/ntfy-settings.md) में NTFY के माध्यम से सूचनाएं सेट करें।
6. ईमेल सेटिंग्स कॉन्फ़िगर करें – [Settings → Email](../user-guide/settings/email-settings.md) में ईमेल सूचनाएं सेट करें।
7. बैकअप सूचनाएं कॉन्फ़िगर करें – [Settings → Backup Notifications](../user-guide/settings/backup-notifications-settings.md) में प्रति-बैकअप या प्रति-सर्वर सूचनाएं सेट करें।

समय क्षेत्र, संख्या प्रारूप और [security configuration](security-configuration.md) जैसी वैकल्पिक सेटिंग्स को कॉन्फ़िगर करने के लिए निम्नलिखित अनुभाग देखें।
