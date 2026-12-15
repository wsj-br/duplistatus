# अनुवाद रखरखाव कार्यप्रवाह {/* #translation-maintenance-workflow */}

सामान्य दस्तावेज़ीकरण कमांड (बिल्ड, डिप्लॉय, स्क्रीनशॉट, README जनरेशन) के लिए, [Documentation Tools](documentation-tools.md) देखें।

## अवलोकन {/* #overview */}

दस्तावेज़ीकरण Docusaurus i18n का उपयोग करता है जिसमें अंग्रेज़ी डिफ़ॉल्ट लोकेल है। स्रोत दस्तावेज़ीकरण `docs/` में रहता है; अनुवाद `i18n/{locale}/` के अंतर्गत लिखे जाते हैं। समर्थित लोकेल: en-GB (डिफ़ॉल्ट), fr, de, es, pt-BR, hi, zh-Hans।

ऐप UI, Docusaurus मार्कडाउन/JSON, SVG एसेट्स और **डिफ़ॉल्ट नोटिफिकेशन टेम्पलेट्स** के लिए **AI अनुवाद** **रिपॉजिटरी रूट** से [**ai-i18n-tools**](https://www.npmjs.com/package/ai-i18n-tools) द्वारा नियंत्रित किया जाता है, जिसे `ai-i18n-tools.config.json` में कॉन्फ़िगर किया गया है (`documentation/` के अंदर नहीं)। अनुवाद कमांड चलाते समय `OPENROUTER_API_KEY` सेट करें।

उसी मशीन पर एक अप्रकाशित चेकआउट आज़माने के लिए (डिफ़ॉल्ट `../ai-i18n-tools`), `pnpm i18n:tools --local` या `./scripts/link-ai-i18n-tools.sh --local` के साथ निर्भरता बदलें। यह CLI (`pnpm i18n:*`) और `ai-i18n-tools/runtime` इम्पोर्ट दोनों को लिंक करता है। स्रोत परिवर्तनों के बाद टूल्स पैकेज को फिर से बनाएं (उस चेकआउट में `pnpm build`)। नवीनतम npm पैकेज को `--remote` के साथ पुनर्स्थापित करें। `link:` स्पेसिफायर को कमिट न करें।

## जब अंग्रेज़ी दस्तावेज़ीकरण बदलता है {/* #when-english-documentation-changes */}

1. `documentation/docs/` में **स्रोत संपादित करें** (केवल अंग्रेज़ी)। लैंडिंग-पेज कॉपी `documentation/src/landing/landing.html` है।
2. **Docusaurus UI स्ट्रिंग्स** (थीम लेबल, नेविगेशन बार, आदि): यदि आवश्यक हो, तो `documentation/` में `pnpm write-translations` चलाएं ताकि `i18n/en/*.json` नई कुंजियाँ प्राप्त कर सके।
3. **हेडिंग IDs**: `pnpm write-heading-ids` (`documentation/` से)।
4. **रिपॉजिटरी रूट** से **अनुवाद करें** (या `documentation/` से नीचे दिए गए शॉर्टकट का उपयोग करें):
   - `pnpm i18n:extract` — Next.js ऐप में `t('…')` से `src/locales/strings.json` को रिफ़्रेश करें।
   - `pnpm i18n:translate:docs` — कॉन्फ़िगरेशन के अनुसार मार्कडाउन, Docusaurus शेल JSON, और लैंडिंग HTML को `documentation/i18n/` और `documentation/src/landing/i18n/` में अनुवाद करें।
   - `pnpm i18n:translate:svg` — कॉन्फ़िगर किए अनुसार `documentation/static/img` के अंतर्गत SVG का अनुवाद करें।
   - `pnpm i18n:translate:json` — `en-GB.json` से `src/locales/templates/` में डिफ़ॉल्ट नोटिफिकेशन टेम्पलेट्स का अनुवाद करें।
   - या सब कुछ चलाएं: `pnpm i18n:translate`।
5. **बिल्ड**: `cd documentation && pnpm build` (सभी लोकेल)।

`documentation/` के अंदर से, वही प्रवाह `pnpm translate` → रूट `i18n:translate`, प्लस `pnpm translate:docs`, `translate:ui`, `translate:svg`, `translate:status`, `i18n:extract`, `i18n:sync` के रूप में वायर्ड हैं।

## UI बहुवचन {/* #ui-plurals */}

Next.js ऐप में कार्डिनल बहुवचन **ai-i18n-tools** का उपयोग करते हैं, न कि हस्तलिखित `_one` / `_other` कुंजियों का।

एक अंग्रेज़ी स्रोत स्ट्रिंग (आमतौर पर बहुवचन) लिखें और `plurals: true` और एक संख्यात्मक `count` के साथ एक **सादा ऑब्जेक्ट लिटरल** पास करें:

```tsx
t("{{count}} backups selected", { plurals: true, count: selectedBackups.size })
```

नियम:

- `item(s)` हेज या `count === 1 ? t('…') : t('…')` जोड़े का उपयोग न करें।
- स्वतंत्र **संख्यात्मक** गणनाओं के लिए अलग `t()` कॉल की आवश्यकता होती है — एक बहुवचन अक्ष दो संख्याओं को फ्लेक्स नहीं कर सकता (उदाहरण के लिए 1 सफल और 2 विफल)। टुकड़ों को संयोजित करें:

```tsx
`${t("Tested {{count}} connections:", { plurals: true, count: total })} ` +
  `${t("{{count}} successful,", { plurals: true, count: successCount })} ` +
  `${t("{{count}} failed", { plurals: true, count: failureCount })}`
```

- गैर-संख्यात्मक इंटरपोलेशन (नाम, लेबल, आदि) उसी बहुवचन स्ट्रिंग में ठीक हैं जैसे `{{count}}`।
- `pnpm i18n:extract` कैटलॉग पंक्ति `"plural": true` को चिह्नित करता है। `pnpm i18n:translate:ui` CLDR फ़ॉर्म भरता है और `src/locales/en-GB.json` लिखता है (केवल बहुवचन कुंजियाँ)।
- `src/i18n.ts` और `src/lib/i18n-server.ts` उस फ़ाइल को `sourcePluralFlatBundle` के रूप में लोड करते हैं ताकि अंग्रेज़ी एकवचन/बहुवचन रनटाइम पर हल हो सकें।

## डिफ़ॉल्ट नोटिफिकेशन टेम्पलेट्स {/* #default-notification-templates */}

सेटिंग्स → टेम्पलेट्स → **रीसेट** `src/locales/templates/{locale}.json` से डिफ़ॉल्ट लोड करता है (`src/lib/default-notification-templates.ts` में वायर्ड)।

1. केवल **`src/locales/templates/en-GB.json`** संपादित करें (अंग्रेज़ी स्रोत)।
2. रिपॉजिटरी रूट से **`pnpm i18n:translate:json`** (या **`pnpm i18n:translate`**) चलाएं।
3. डिफ की समीक्षा करें — `{backup_name}` और `{problem_table}` जैसे प्लेसहोल्डर अपरिवर्तित रहने चाहिए; `priority` और `tags` को `ai-i18n-tools.config.json` में `keyPolicy` द्वारा छोड़ दिया जाता है।
4. JSON ब्लॉक कवरेज देखने के लिए **`pnpm i18n:status`** चलाएं।

फ्लैग्स (`--locale`, `--force`, आदि) के लिए [ai-i18n-tools JSON guide](https://wsj-br.github.io/ai-i18n-tools/guide/json.html) देखें।

## Landing page HTML {/* #landing-page-html */}

दस्तावेज़ों का Homepage मुख्य भाग एक एकल अंग्रेज़ी HTML फ़ाइल है, न कि React सेक्शन घटक।

1. **`documentation/src/landing/landing.html`** (और लेआउट के लिए `documentation/src/landing/landing.css`) को संपादित करें। हैश आईडी `features`, `dashboard`, `workflow`, `security`, और `install` को बनाए रखें।
2. रेपो रूट से **`pnpm i18n:translate:docs`** चलाएँ (या `documentation/` से `pnpm translate:docs`)।
3. जनरेट की गई प्रतियां **`documentation/src/landing/i18n/{locale}/landing.html`** में लिखी जाती हैं। उन फ़ाइलों को मैन्युअल रूप से संपादित न करें।

`translate-docs` [HTML pages](https://wsj-br.github.io/ai-i18n-tools/guide/documents/html-pages.html) पाइपलाइन का उपयोग करता है: दृश्य टेक्स्ट और `alt` / `title` / `aria-label` का अनुवाद किया जाता है; `<pre>` और `<code>` अंग्रेज़ी में रहते हैं। Navbar लेबल और पृष्ठ शीर्षक Docusaurus `Translate` (`homepage.nav.*`, `homepage.meta.*`) में रहते हैं।

इस फ़ाइल में `data-i18n` मार्कर न जोड़ें, और इसे `ui.sourceRoots` के अंतर्गत सूचीबद्ध न करें। एक ही HTML फ़ाइल दस्तावेज़ पाइपलाइन और UI-strings पाइपलाइन दोनों में नहीं होनी चाहिए।

## Glossary {/* #glossary */}

- दस्तावेज़ों के लिए **UI terminology** प्रत्येक `ui[]` कैटलॉग से आती है जिसमें `uiGlossary` चालू (डिफ़ॉल्ट) रहता है। Next.js ऐप कैटलॉग `src/locales/strings.json` है (जिसे `pnpm i18n:extract` द्वारा तैयार किया गया है)। `glossary.uiGlossary` सेट न करें; वह कुंजी अस्वीकार कर दी जाती है।
- **Overrides** `documentation/glossary-user.csv` में रहते हैं (कॉन्फ़िगरेशन में `glossary.userGlossary`)। कॉलम प्रारूप के लिए [ai-i18n-tools glossary docs](https://github.com/wsj-br/ai-i18n-tools/blob/main/docs/GETTING_STARTED.md) देखें।
- CSV टेम्पलेट जनरेट करें: `pnpm i18n:glossary-generate` (रूट)।

## Cache {/* #cache */}

ai-i18n-tools के लिए अनुवाद कैश रेपो रूट पर `.translation-cache/` के अंतर्गत है (`ai-i18n-tools.config.json` में `cacheDir`)। यह gitignored है। जब आपको पूर्ण रिफ्रेश की आवश्यकता हो, तो [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools) दस्तावेज़ के अनुसार `pnpm i18n:status` और CLI के `--force` / कैश फ़्लैग का उपयोग करें।

## Heading IDs and anchors {/* #heading-ids-and-anchors */}

स्पष्ट आईडी का उपयोग करें ताकि लिंक भाषाओं के बीच स्थिर (Stable) रहें। MDX टिप्पणी सिंटैक्स को प्राथमिकता दें (`pnpm write-heading-ids`, `--syntax mdx-comment` का उपयोग करता है):

```markdown
## This is a heading {/* #this-is-a-heading */}
```

`h2` और उसके नीचे आईडी रखें। Docusaurus `write-heading-ids` `h1` (पृष्ठ/साइडबार शीर्षक) को छोड़ देता है। `documentation/docusaurus.config.ts` अनुमानित शीर्षकों से हेडिंग-आईडी टिप्पणियों को भी हटा देता है, क्योंकि Docusaurus मेटाडेटा निष्कर्षण अभी भी केवल क्लासिक `{#id}` को हटाता है।

```bash
cd documentation
pnpm write-heading-ids
```

## Ignore lists {/* #ignore-lists */}

उन पथों के लिए जिन्हें दस्तावेज़ अनुवादक को छोड़ देना चाहिए, रेपो रूट पर `.translate-ignore` का उपयोग करें (`.gitignore` के समान विचार), यदि आप अपने वर्कफ़्लो के लिए एक जोड़ते हैं।

## Docusaurus theme JSON {/* #docusaurus-theme-json */}

`pnpm write-translations` Docusaurus UI स्ट्रिंग्स को `documentation/i18n/en/` में निकालता है। **ai-i18n-tools** `translate-docs` चरण (`markdownOutput.style: "docusaurus"` के साथ) `ai-i18n-tools.config.json` के अनुसार, मार्कडाउन के साथ प्रत्येक लोकेल के अंतर्गत अनुवादित JSON भरता है।

## Troubleshooting {/* #troubleshooting */}

- `OPENROUTER_API_KEY` **सेट नहीं है** — इसे एक्सपोर्ट करें या रेपो रूट पर `.env.local` में जोड़ें।
- **Model / quality** — `ai-i18n-tools.config.json` में `openrouter.translationModels` और संबंधित विकल्पों को समायोजित करें।
- **Glossary** — `documentation/glossary-user.csv` को संपादित करें या UI स्ट्रिंग्स को पुन: जनरेट करें और एक्सट्रैक्ट + अनुवाद को फिर से चलाएँ।

## Adding a new language {/* #adding-a-new-language */}

1. लोकेल को Docusaurus `i18n.locales` और `documentation/docusaurus.config.ts` में `localeConfigs` में जोड़ें।
2. उसी लोकेल को `ai-i18n-tools.config.json` (रेपो रूट) में `targetLocales` में जोड़ें।
3. रूट पर `pnpm i18n:generate-ui-languages` चलाएँ, फिर आवश्यकतानुसार `pnpm i18n:extract` / अनुवाद कमांड चलाएँ।
