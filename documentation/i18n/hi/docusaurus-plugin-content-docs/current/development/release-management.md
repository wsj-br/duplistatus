# रिलीज़ प्रबंधन {/* #release-management */}

## संस्करण (सिमेंटिक वर्ज़निंग) {/* #versioning-semantic-versioning */}

यह प्रोजेक्ट सिमेंटिक वर्ज़निंग (SemVer) का पालन करता है जिसका प्रारूप `MAJOR.MINOR.PATCH` है:

- **MAJOR** संस्करण (x.0.0): जब आप असंगत API परिवर्तन करते हैं
- **MINOR** संस्करण (0.x.0): जब आप बैकवर्ड-कम्पैटिबल तरीके से कार्यक्षमता जोड़ें
- **PATCH** संस्करण (0.0.x): जब आप बैकवर्ड-कम्पैटिबल बग फिक्स करते हैं

## रिलीज़-पूर्व चेकलिस्ट {/* #pre-release-checklist */}

नया संस्करण रिलीज़ करने से पहले, सुनिश्चित करें कि आपने निम्नलिखित कार्य पूरे कर लिए हैं:

- [ ] सभी परिवर्तन कमिट कर दिए गए हैं और `vMAJOR.MINOR.x` ब्रांच पर पुश कर दिए गए हैं।
- [ ] संस्करण संख्या को `package.json` में अपडेट किया गया है (इसे फ़ाइलों में सिंक्रोनाइज़ करने के लिए `scripts/update-version.sh` का उपयोग करें)।
- [ ] सभी टेस्ट पास हो गए हैं (devel मोड, लोकल, docker और podman में)।
- [ ] `pnpm docker:up` के साथ एक Docker कंटेनर शुरू करें और डेवलपमेंट एनवायरनमेंट तथा Docker कंटेनर के बीच संस्करण की स्थिरता को सत्यापित करने के लिए `scripts/compare-versions.sh` चलाएं (इसके लिए Docker कंटेनर का चलना आवश्यक है)। यह स्क्रिप्ट SQLite संस्करणों की तुलना केवल मेजर संस्करण के आधार पर करती है (उदाहरण के लिए, 3.45.1 और 3.51.1 को संगत माना जाता है), और Node, npm, तथा duplistatus संस्करणों की सटीक तुलना करती है।
- [ ] दस्तावेज़ अपडेट हैं, स्क्रीनशॉट अपडेट करें (`pnpm take-screenshots` का उपयोग करें)
- [ ] रिलीज़ नोट्स `documentation/docs/release-notes/VERSION.md` में तैयार हैं।
- [ ] `documentation/docs/intro.md` से `README.md`, `README_dockerhub.md`, और `RELEASE_NOTES_github_VERSION.md` को रिफ्रेश करने के लिए `pnpm release:github:dry` चलाएं। यदि `README.md` बदलता है तो उसे कमिट करें, फिर तब तक ड्राई-रन चलाएं जब तक वर्किंग ट्री क्लीन न हो जाए।

## रिलीज़ प्रक्रिया का अवलोकन {/* #release-process-overview */}

अनुशंसित रिलीज़ प्रक्रिया **GitHub Pull Requests और Releases** का उपयोग करती है (नीचे देखें)। यह बेहतर दृश्यता, समीक्षा क्षमताएं प्रदान करती है, और स्वचालित रूप से Docker इमेज बिल्ड को ट्रिगर करती है। कमांड-लाइन विधि एक विकल्प के रूप में उपलब्ध है।

## विधि 1: GitHub पुल रिक्वेस्ट और रिलीज़ (अनुशंसित) {/* #method-1-github-pull-request-and-release-recommended */}

यह पसंदीदा विधि है क्योंकि यह बेहतर ट्रैसेबिलिटी प्रदान करती है और स्वचालित रूप से Docker बिल्ड को ट्रिगर करती है।

### चरण 1: पुल रिक्वेस्ट बनाएं {/* #step-1-create-pull-request */}

1. GitHub पर [duplistatus रिपॉजिटरी](https://github.com/wsj-br/duplistatus) पर जाएं।
2. **"Pull requests"** टैब पर क्लिक करें।
3. **"New pull request"** पर क्लिक करें।
4. **base branch** को `master` और **compare branch** को `vMAJOR.MINOR.x` पर सेट करें।
5. सब कुछ सही दिखने के लिए परिवर्तनों का पूर्वावलोकन देखें।
6. **"Create pull request"** पर क्लिक करें।
7. एक वर्णनात्मक शीर्षक (जैसे, "Release v1.2.0") और परिवर्तनों का सारांश देने वाला विवरण जोड़ें।
8. फिर से **"Create pull request"** पर क्लिक करें।

### चरण 2: पुल रिक्वेस्ट मर्ज करें {/* #step-2-merge-the-pull-request */}

पुल रिक्वेस्ट की समीक्षा करने के बाद:

1. यदि कोई संघर्ष नहीं है, तो हरे रंग के **"Merge pull request"** बटन पर क्लिक करें।
2. अपनी मर्ज रणनीति चुनें (आमतौर पर "Create a merge commit")।
3. मर्ज की पुष्टि करें।

### चरण 3: GitHub रिलीज़ बनाएं {/* #step-3-create-github-release */}

एक बार मर्ज पूरा हो जाने पर, एक GitHub रिलीज़ बनाएं:

1. GitHub पर [duplistatus repository](https://github.com/wsj-br/duplistatus) पर नेविगेट करें।
2. **"Releases"** अनुभाग पर जाएं (या दाईं ओर के साइडबार में "Releases" पर क्लिक करें)।
3. **"Draft a new release."** पर क्लिक करें।
4. **"Choose a tag"** फ़ील्ड में, अपना नया संस्करण संख्या `vMAJOR.MINOR.PATCH` प्रारूप में टाइप करें (उदाहरण के लिए, `v1.2.0`)। यह एक नया टैग बनाएगा।
5. लक्ष्य शाखा के रूप में `master` चुनें।
6. एक **release title** जोड़ें (उदाहरण के लिए, "Release v1.2.0")।
7. इस संस्करण में किए गए परिवर्तनों का दस्तावेजीकरण करने वाला एक **description** जोड़ें। आप यह कर सकते हैं:
   - `RELEASE_NOTES_github_VERSION.md` से सामग्री कॉपी करें (`scripts/generate-readme-from-intro.sh` द्वारा उत्पन्न)
   - या `documentation/docs/release-notes/` से रिलीज़ नोट्स का संदर्भ लें (लेकिन ध्यान दें कि GitHub रिलीज़ में सापेक्ष लिंक काम नहीं करेंगे)
8. **"Publish release."** पर क्लिक करें।

**क्या स्वचालित रूप से होता है:**
- एक नया Git टैग बनाया जाता है
- "Build and Publish Docker Image" वर्कफ़्लो ट्रिगर होता है
- AMD64 और ARM64 आर्किटेक्चर के लिए Docker इमेज बनाई जाती हैं
- इमेज यहां पुश की जाती हैं:
  - Docker Hub: `wsjbr/duplistatus:VERSION` और `wsjbr/duplistatus:latest` (यदि यह नवीनतम रिलीज़ है)
  - GitHub Container Registry: `ghcr.io/wsj-br/duplistatus:VERSION` और `ghcr.io/wsj-br/duplistatus:latest` (यदि यह नवीनतम रिलीज़ है)

## विधि 2: कमांड लाइन (वैकल्पिक) {/* #method-2-command-line-alternative */}

उस कमिट से जिसे रिलीज़ किया जाना चाहिए (आमतौर पर `master`, पहले ही पुश किया जा चुका है), एक साफ़ वर्किंग ट्री और `documentation/docs/release-notes/VERSION.md` के साथ:

```bash
pnpm release:github:dry   # regenerate README.md and GitHub notes; stop if tracked files changed
pnpm release:github       # refresh GitHub notes only, tag vVERSION at HEAD, publish the release, and deploy the docs
```

`pnpm release:github:dry` को `scripts/generate-readme-from-intro.sh` चलाता है। वह `README.md` और gitignored `RELEASE_NOTES_github_VERSION.md` को फिर से लिखता है (GitHub रिलीज़ बॉडी के लिए पूर्ण लिंक)। यदि ट्रैक की गई फ़ाइलें बदलती हैं, तो ड्राई-रन रुक जाता है ताकि आप उन्हें कमिट कर सकें — आमतौर पर `README.md` में संस्करण बैज — और ड्राई-रन को फिर से चला सकें।

`pnpm release:github` `README.md` को फिर से नहीं लिखता है। यह केवल gitignored नोट्स फ़ाइल को ताज़ा करता है, HEAD पर `vVERSION` को टैग करता है, और रिलीज़ प्रकाशित करता है। प्रकाशन Docker इमेज वर्कफ़्लो को शुरू करता है। स्क्रिप्ट फिर **Deploy documentation** GitHub क्रियाएं वर्कफ़्लो शुरू करने के लिए `documentation/` में `pnpm run deploy` चलाती है, जो Docusaurus साइट बनाता है और इसे GitHub Pages पर प्रकाशित करता है। यदि टैग `vVERSION` या वह GitHub रिलीज़ पहले से मौजूद है, तो स्क्रिप्ट उन्हें हटा देती है और वर्तमान HEAD पर टैग को फिर से बनाती है। क्लीन-ट्री जांच को छोड़ने के लिए `--verify-clean=false` पास करें।

नीचे दिए गए चरण वही ऑपरेशन हैं जो हाथ से चलाए जाते हैं।

### चरण 1: स्थानीय मास्टर शाखा अपडेट करें {/* #step-1-update-local-master-branch */}

सुनिश्चित करें कि आपकी स्थानीय `master` शाखा अप-टू-डेट है:

```bash
# Checkout the master branch
git checkout master

# Pull the latest changes from the remote repository
git pull origin master
```

### चरण 2: डेवलपमेंट शाखा मर्ज करें {/* #step-2-merge-development-branch */}

`vMAJOR.MINOR.x` शाखा को `master` में मर्ज करें:

```bash
# Merge the vMAJOR.MINOR.x branch into master
git merge vMAJOR.MINOR.x
```

यदि **merge conflicts** हैं, तो उन्हें मैन्युअल रूप से हल करें:
1. संघर्ष वाली फ़ाइलों को संपादित करें
2. हल की गई फ़ाइलों को स्टेज करें: `git add <file>`
3. मर्ज पूरा करें: `git commit`

### चरण 3: रिलीज़ को टैग करें {/* #step-3-tag-the-release */}

नए संस्करण के लिए एक एनोटेटेड टैग बनाएं:

```bash
# Create an annotated tag for the new version
git tag -a vMAJOR.MINOR.PATCH -m "Release vMAJOR.MINOR.PATCH - Brief description"
```

`-a` फ़्लैग एक एनोटेटेड टैग बनाता है (रिलीज़ के लिए अनुशंसित), और `-m` फ़्लैग एक संदेश जोड़ता है।

### चरण 4: GitHub पर पुश करें {/* #step-4-push-to-github */}

अपडेट की गई `master` शाखा और नया टैग दोनों पुश करें:

```bash
# Push the updated master branch
git push origin master

# Push the new tag
git push origin vMAJOR.MINOR.PATCH
```

वैकल्पिक रूप से, सभी टैग एक साथ पुश करें: `git push --tags`

### चरण 5: GitHub रिलीज़ बनाएं {/* #step-5-create-github-release */}

टैग पुश करने के बाद, Docker बिल्ड वर्कफ़्लो को ट्रिगर करने के लिए एक GitHub रिलीज़ (विधि 1, चरण 3 देखें) बनाएं।

## मैन्युअल Docker इमेज बिल्ड {/* #manual-docker-image-build */}

रिलीज़ बनाए बिना Docker इमेज बिल्ड वर्कफ़्लो को मैन्युअल रूप से ट्रिगर करने के लिए:

1. GitHub पर [duplistatus रिपॉजिटरी](https://github.com/wsj-br/duplistatus) पर जाएं।
2. **"क्रियाएं"** टैब पर क्लिक करें।
3. **"Build and Publish Docker Image"** वर्कफ़्लो चुनें।
4. **"Run workflow"** पर क्लिक करें।
5. बिल्ड करने के लिए ब्रांच चुनें (आमतौर पर `master`)।
6. फिर से **"Run workflow"** पर क्लिक करें।

**नोट:** मैन्युअल बिल्ड स्वचालित रूप से इमेज को `latest` के रूप में टैग नहीं करेंगे जब तक कि वर्कफ़्लो यह निर्धारित न कर ले कि यह नवीनतम रिलीज़ है।

## दस्तावेज़ीकरण रिलीज़ करना {/* #releasing-documentation */}

दस्तावेज़ीकरण [GitHub Pages](https://wsj-br.github.io/duplistatus/) पर होस्ट किया गया है। `pnpm release:github` GitHub रिलीज़ प्रकाशित करने के बाद इसे डिप्लॉय करता है। एप्लिकेशन रिलीज़ के बीच साइट को अपडेट करने के लिए, इन चरणों का पालन करें:

### पूर्वापेक्षाएँ {/* #prerequisites */}

1. GitHub CLI (`gh auth login`) को प्रमाणित करें ताकि यह वर्कफ़्लो शुरू कर सके।
2. रिपॉजिटरी **सेटिंग्स → Pages** में, **Source** को **GitHub Actions** पर सेट करें (Deploy from a branch नहीं)।

### दस्तावेज़ीकरण डिप्लॉय करें {/* #deploy-documentation */}

1. `documentation` डायरेक्टरी पर जाएं:

```bash
cd documentation
```

2. सुनिश्चित करें कि सभी दस्तावेज़ीकरण परिवर्तन कमिट किए गए हैं और `master` पर पुश किए गए हैं।

3. दस्तावेज़ीकरण को बिल्ड और डिप्लॉय करें:

```bash
pnpm run deploy
```

यह कमांड:
- `master` पर **Deploy documentation** वर्कफ़्लो शुरू करेगी
- Node 24 पर Docusaurus साइट को बिल्ड करेगी
- इसे [https://wsj-br.github.io/duplistatus/](https://wsj-br.github.io/duplistatus/) पर GitHub Pages पर प्रकाशित करेगी

### दस्तावेज़ीकरण कब डिप्लॉय करें {/* #when-to-deploy-documentation */}

दस्तावेज़ीकरण अपडेट डिप्लॉय करें:
- `master` में दस्तावेज़ीकरण परिवर्तन मर्ज करने के बाद
- नया संस्करण रिलीज़ करते समय (यदि दस्तावेज़ीकरण अपडेट किया गया था)
- महत्वपूर्ण दस्तावेज़ीकरण सुधारों के बाद

**नोट:** दस्तावेज़ीकरण डिप्लॉयमेंट एप्लिकेशन रिलीज़ से स्वतंत्र है। आप एप्लिकेशन रिलीज़ के बीच कई बार दस्तावेज़ीकरण डिप्लॉय कर सकते हैं।

### GitHub के लिए रिलीज़ नोट्स तैयार करना {/* #preparing-release-notes-for-github */}

जब `generate-readme-from-intro.sh` स्क्रिप्ट को चलाया जाता है, तो यह स्वचालित रूप से GitHub रिलीज़ नोट्स तैयार करती है। यह `documentation/docs/release-notes/VERSION.md` से रिलीज़ नोट्स पढ़ती है (जहाँ VERSION को `package.json` से निकाला जाता है) और प्रोजेक्ट रूट में `RELEASE_NOTES_github_VERSION.md` बनाती है।

**उदाहरण:**

```bash
# This will generate README.md, README_dockerhub.md, and RELEASE_NOTES_github_VERSION.md
./scripts/generate-readme-from-intro.sh
```

बनाई गई रिलीज़ नोट्स फ़ाइल को कॉपी करके सीधे GitHub रिलीज़ विवरण में पेस्ट किया जा सकता है। सभी लिंक और इमेज GitHub रिलीज़ संदर्भ में सही ढंग से काम करेंगे।

**नोट:** उत्पन्न फ़ाइल अस्थायी है और GitHub रिलीज़ बनाने के बाद इसे हटाया जा सकता है। यदि आप इन फ़ाइलों को कमिट नहीं करना चाहते हैं, तो `RELEASE_NOTES_github_*.md` को `.gitignore` में जोड़ें।

### README.md अपडेट करें {/* #update-readmemd */}

यदि आपने `documentation/docs/intro.md` में बदलाव किए हैं, तो रिपॉजिटरी `README.md` को फिर से जनरेट करें। GitHub रिलीज़ से पहले, `pnpm release:github:dry` उसी स्क्रिप्ट को चलाता है और `RELEASE_NOTES_github_VERSION.md` को भी फिर से लिखता है:

```bash
./scripts/generate-readme-from-intro.sh
# or, as the release preflight:
pnpm release:github:dry
```

यह स्क्रिप्ट:
- `package.json` से संस्करण निकालती है
- `documentation/docs/intro.md` से `README.md` जनरेट करती है (Docusaurus एडमोनिशन को GitHub-शैली के अलर्ट में बदलती है, लिंक और छवियों को परिवर्तित करती है)
- Docker Hub के लिए `README_dockerhub.md` बनाती है (Docker Hub-संगत फ़ॉर्मेटिंग के साथ)
- `documentation/docs/release-notes/VERSION.md` से `RELEASE_NOTES_github_VERSION.md` जनरेट करती है (लिंक और छवियों को एब्सोल्यूट URL में बदलती है)
- `doctoc` का उपयोग करके विषय-सूची (table of contents) को अपडेट करती है

अपनी रिलीज़ के साथ अपडेट की गई `README.md` को कमिट और पुश करें।
