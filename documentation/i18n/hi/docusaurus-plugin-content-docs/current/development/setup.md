# डेवलपमेंट सेटअप {/* #development-setup */}

## पूर्वापेक्षाएँ {/* #prerequisites */}

- Docker / Docker Compose
- Node.js (`package.json` में `engines.node` देखें)
- pnpm (`package.json` में `engines.pnpm` / `packageManager` देखें)
- SQLite3
- Inkscape (दस्तावेज़ीकरण SVG अनुवाद और PNG निर्यात के लिए; केवल तभी आवश्यक है यदि आप `translate` या `translate:svg` चलाते हैं)
- bat/batcat (`translate:help` का सुंदर संस्करण दिखाएँ के लिए)
- direnv (`.env*` फ़ाइलें स्वचालित रूप से लोड करने के लिए)
- Playwright Chromium (`pnpm install` के बाद `pnpm take-screenshots:install` चलाएँ; यह `playwright install chromium` चलाता है)

## चरण {/* #steps */}

### 1. रिपॉजिटरी को क्लोन करें: {/* #1-clone-the-repository */}

    ```bash
    git clone https://github.com/wsj-br/duplistatus.git
    cd duplistatus
    ```

### 2. निर्भरताएँ (Dependencies) स्थापित करें (Debian/Ubuntu): {/* #2-install-dependencies-debianubuntu */}

    ```bash
    sudo apt update
    sudo apt install sqlite3 git inkscape bat -y
    sudo apt install -y build-essential python3 python3-dev python3-setuptools make g++ gcc pkg-config 
    ```

### 3. पुराने Node.js इंस्टॉलेशन हटाएँ (यदि आपने इसे पहले ही इंस्टॉल कर रखा है) {/* #3-remove-old-nodejs-installations-if-you-already-have-it-installed */}

    ```bash
    sudo apt-get purge nodejs npm -y
    sudo apt-get autoremove -y
    sudo rm -rf /usr/local/bin/npm 
    sudo rm -rf /usr/local/share/man/man1/node* 
    sudo rm -rf /usr/local/lib/dtrace/node.d
    rm -rf ~/.npm
    rm -rf ~/.node-gyp
    sudo rm -rf /opt/local/bin/node
    sudo rm -rf /opt/local/include/node
    sudo rm -rf /opt/local/lib/node_modules
    sudo rm -rf /usr/local/lib/node*
    sudo rm -rf /usr/local/include/node*
    sudo rm -rf /usr/local/bin/node*
    ```

### 4. Node.js और pnpm इंस्टॉल करें: {/* #4-install-nodejs-and-pnpm */}

    ```bash
    curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
    source ~/.bashrc
    nvm install --lts
    nvm use --lts
    npm config set allow-scripts=pnpm --location=user
    npm install -g pnpm npm-check-updates doctoc
    ```

### 5. direnv समर्थन सेट अप करें {/* #5-set-up-direnv-support */}

अपनी `~/.bashrc` फ़ाइल में ये पंक्तियाँ जोड़ें

    ```bash 
    # direnv support (apt install direnv)
    eval "$(direnv hook bash)"
    ```

इस कमांड के साथ:

    ```bash 
    (echo "# direnv support (apt install direnv)"; echo 'eval "$(direnv hook bash)') >> ~/.bashrc
    ```

रिपॉजिटरी के बेस-डायरेक्टरी में, चलाएँ:

    ```bash
    direnv allow
    ```

अपनी `~/.profile` फ़ाइल में ये पंक्तियाँ जोड़ें

    ```bash 
    # export the Bash environment (needed for code editor or AI Agents to load it).
    export BASH_ENV="$HOME/.bashrc"
    ```

इस कमांड के साथ:

    ```bash 
    (echo "# export the Bash environment (needed for code editor or AI Agents to load it)."; \
     echo 'export BASH_ENV="$HOME/.bashrc"') >> ~/.profile
    ```

  :::info
  आपको टर्मिनल को फिर से खोलना होगा या इन परिवर्तनों के प्रभावी होने के लिए कोड एडिटर IDE (Visual Studio Code, 
  Cursor, Lingma, Antigravity, Zed, ...) को बंद करें/फिर से खोलें की आवश्यकता हो सकती है।
  :::

### 6. रिपॉजिटरी के बेस-डायरेक्टरी में इन वेरिएबल्स के साथ `.env` फ़ाइल बनाएँ। {/* #6-create-the-env-file-at-the-repository-basedir-with-these-variables */}

- आप `VERSION` के लिए किसी भी मान का उपयोग कर सकते हैं; डेवलपमेंट स्क्रिप्ट का उपयोग करते समय यह स्वचालित रूप से अपडेट हो जाएगा।
- `ADMIN_PASSWORD` और `USER_PASSWORD` के लिए रैंडम पासवर्ड का उपयोग करें; इन पासवर्ड का उपयोग `pnpm take-screenshots` स्क्रिप्ट में किया जाएगा।
- आप [openrouter.ai](https://openrouter.ai) से `OPENROUTER_API_KEY` प्राप्त कर सकते हैं।

    ```bash
    VERSION=x.x.x

    # Development user passwords
    ADMIN_PASSWORD="admin_secret"
    USER_PASSWORD="user_secret"


    # Openrouter.ai API key for translation scripts in documentation 
    OPENROUTER_API_KEY=sk-or-v1-your-key-for-translate-files
    ```

## उपलब्ध स्क्रिप्ट्स {/* #available-scripts */}

प्रोजेक्ट में विभिन्न डेवलपमेंट कार्यों के लिए कई npm स्क्रिप्ट शामिल हैं:

### डेवलपमेंट स्क्रिप्ट्स {/* #development-scripts */}
- `pnpm dev` - Next.js डेवलपमेंट सर्वर (पोर्ट 8666) और क्रॉन सर्विस (पोर्ट 8667) को `concurrently` के माध्यम से एक साथ शुरू करें (प्री-चेक शामिल हैं)। CTRL-C दोनों को रोक देता है। Next.js के लिए `NODE_OPTIONS` को `scripts/dev-preload.cjs` लोड करना होता है, जो `scripts/peer-ip.cjs` (IP अनुमति सूचियों के लिए TCP पीयर एड्रेस) और रिक्वेस्ट-लॉग टाइमस्टैम्प लागू करता है।
- `pnpm dev:next` - केवल Next.js डेवलपमेंट सर्वर को पोर्ट 8666 पर शुरू करें (क्रॉन के बिना)।
- `pnpm build` - प्रोडक्शन के लिए एप्लिकेशन को बिल्ड करें (प्री-चेक शामिल हैं)
- `pnpm lint` - कोड की गुणवत्ता की जाँच करने के लिए ESLint चलाएँ
- `pnpm typecheck` - TypeScript टाइप जाँच चलाएँ
- `scripts/upgrade-dependencies.sh` — प्रत्येक वर्कस्पेस पैकेज का बिल्ड-सुरक्षित अपग्रेड (स्वतः-पता लगाया गया)। `npm-check-updates` के साथ नवीनतम संस्करणों को रिज़ॉल्व करता है, वर्कस्पेस रूट से इंस्टॉल करता है, और केवल उन अपग्रेड को रखता है जो प्रत्येक पैकेज के `typecheck`/`lint` को पास करते हैं (जब लिंट स्टैक नवीनतम मेजर वर्शन की अनुमति नहीं देता है, तो पीयर गेट्स `eslint` / `typescript` को पिन करते हैं)। फिर `pnpm audit` / `audit --fix` चलाता है और किसी भी सुरक्षा फिक्स को बलपूर्वक लागू करता है (और रिपोर्ट करता है) जिसके लिए कोड में बदलाव की आवश्यकता होती है। वर्कस्पेस लॉकफ़ाइल और ब्राउज़रलिस्ट को रिफ्रेश करता है। जब `scripts/check-domutils-compat.js` मौजूद होता है, तो यह यह भी रिपोर्ट करता है कि क्या `packages/domutils-compat` को हटाया जा सकता है। `source ./scripts/upgrade-dependencies.sh` को प्राथमिकता दें ताकि **nvm** आपके शेल पर लागू हो; CI या ऑटोमेशन में, फ़ाइल को सीधे निष्पादित करते समय `CI=1` या `UPGRADE_ALLOW_EXEC=1` का उपयोग करें। केवल Node/pnpm टूलिंग के लिए `scripts/upgrade-tools.sh` भी देखें।
- `pnpm check:domutils-compat` — रिपोर्ट करता है कि क्या `packages/domutils-compat` अभी भी आवश्यक है। अपग्रेड स्क्रिप्ट इस जाँच को स्वचालित रूप से चलाती है। उस अस्थायी रैपर को केवल तब हटाएँ जब जाँच यह कहे कि किसी भी इंस्टॉल किए गए पैकेज को अब पुनर्स्थापित `domutils` हेल्पर्स की आवश्यकता नहीं है।
- `scripts/clean-workspace.sh` - वर्कस्पेस को साफ़ करें
- `pnpm i18n:tools --local` / `--remote` — किसी सिबलिंग `ai-i18n-tools` चेकआउट को लिंक करें या नवीनतम npm पैकेज (`scripts/link-ai-i18n-tools.sh`) को रिस्टोर करें। स्विच करने के बाद `pnpm dev` को रीस्टार्ट करें ताकि Next.js सर्वर लिंक किए गए चेकआउट को पिक कर सके। `link:` स्पेसिफायर को कमिट न करें।

**नोट:** `preinstall` स्क्रिप्ट स्वचालित रूप से पैकेज मैनेजर के रूप में pnpm को लागू करती है।

### डॉक्यूमेंटेशन स्क्रिप्ट्स {/* #documentation-scripts */}

ये स्क्रिप्ट्स `documentation/` डायरेक्टरी से चलाई जानी चाहिए:

- `pnpm start` - डॉक्यूमेंटेशन साइट को प्रोडक्शन मोड में बिल्ड और सर्व करें (डिफ़ॉल्ट रूप से पोर्ट 3000)
- `pnpm start:en` - अंग्रेज़ी में डॉक्यूमेंटेशन डेवलपमेंट सर्वर शुरू करें (हॉट रीलोडिंग सक्षम)
- `pnpm start:fr` - फ़्रेंच लोकेल में डॉक्यूमेंटेशन डेवलपमेंट सर्वर शुरू करें (हॉट रीलोडिंग सक्षम)
- `pnpm start:de` - जर्मन लोकेल में डॉक्यूमेंटेशन डेवलपमेंट सर्वर शुरू करें (हॉट रीलोडिंग सक्षम)
- `pnpm start:es` - स्पैनिश लोकेल में डॉक्यूमेंटेशन डेवलपमेंट सर्वर शुरू करें (हॉट रीलोडिंग सक्षम)
- `pnpm start:pt-br` - पुर्तगाली (ब्राज़ील) लोकेल में डॉक्यूमेंटेशन डेवलपमेंट सर्वर शुरू करें (हॉट रीलोडिंग सक्षम)
- `pnpm build` - प्रोडक्शन के लिए डॉक्यूमेंटेशन साइट को बिल्ड करें
- `pnpm write-translations` - डॉक्यूमेंटेशन से अनुवाद योग्य स्ट्रिंग्स निकालें
- `pnpm translate` - AI का उपयोग करके डॉक्यूमेंटेशन फ़ाइलें अनुवादित करें ([Translation Workflow](translation-workflow) देखें)
- `pnpm lint` - डॉक्यूमेंटेशन सोर्स फ़ाइलों पर ESLint चलाएँ

डेवलपमेंट सर्वर (`start:*`) तेज़ डेवलपमेंट के लिए हॉट मॉड्यूल रिप्लेसमेंट प्रदान करते हैं। डिफ़ॉल्ट पोर्ट 3000 है।

### प्रोडक्शन स्क्रिप्ट्स {/* #production-scripts */}
- `pnpm build-local` - लोकल प्रोडक्शन के लिए बिल्ड और तैयारी करें (प्री-चेक शामिल हैं, स्टैटिक फ़ाइलें स्टैंडअलोन डायरेक्टरी में कॉपी करता है)
- `pnpm start-local` - लोकल स्तर पर प्रोडक्शन सर्वर शुरू करें (पोर्ट 8666, प्री-चेक शामिल हैं)। **नोट:** पहले `pnpm build-local` चलाएँ। `--require ./scripts/peer-ip.cjs` के साथ स्टैंडअलोन सर्वर शुरू करता है।
- `pnpm start` - उसी पीयर-IP प्रीलोड के साथ प्रोडक्शन सर्वर (पोर्ट 9666) शुरू करें। Docker उसी स्क्रिप्ट को लोड करने के लिए `docker-entrypoint.sh` का उपयोग करता है।

### Docker स्क्रिप्ट्स {/* #docker-scripts */}
- `pnpm docker:up` - Docker Compose स्टैक शुरू करें
- `pnpm docker:down` - Docker Compose स्टैक रोकें
- `pnpm docker:clean` - Docker एनवायरनमेंट और कैश साफ़ करें
- `pnpm docker:devel` - `wsj-br/duplistatus:devel` के रूप में टैग की गई एक डेवलपमेंट Docker इमेज बिल्ड करें

### क्रॉन सर्विस स्क्रिप्ट्स {/* #cron-service-scripts */}
- `pnpm cron:start` - प्रोडक्शन मोड में क्रॉन सर्विस शुरू करें
- `pnpm cron:dev` - फ़ाइल वाचिंग के साथ डेवलपमेंट मोड में केवल क्रॉन सर्विस शुरू करें (पोर्ट 8667)। `pnpm dev` का उपयोग करते समय आमतौर पर इसकी आवश्यकता नहीं होती है, जो पहले से ही क्रॉन शुरू कर देता है।
- `pnpm cron:start-local` - परीक्षण के लिए स्थानीय रूप से क्रॉन सर्विस शुरू करें (पोर्ट 8667)

### परीक्षण स्क्रिप्ट्स {/* #test-scripts */}
- `pnpm generate-test-data` - परीक्षण बैकअप डेटा जनरेट करें (--servers=N पैरामीटर की आवश्यकता है)
- `pnpm validate-csv-export` - CSV निर्यात कार्यक्षमता को मान्य करें
- `pnpm test-entrypoint` - स्थानीय डेवलपमेंट में Docker एंट्रीपॉइंट स्क्रिप्ट का परीक्षण करें ([Test Scripts](test-scripts) देखें)
- `pnpm take-screenshots` - डॉक्यूमेंटेशन के लिए स्क्रीनशॉट लें ([Documentation Tools](documentation-tools) देखें)

अतिदेय जाँच, क्रॉन हेल्थ चेक, और SMTP परीक्षण चल रहे एप्लिकेशन और `curl` के माध्यम से किए जाते हैं ([Test Scripts](test-scripts) देखें); उनके लिए पुराने स्टैंडअलोन `pnpm` हेल्पर्स हटा दिए गए थे।
