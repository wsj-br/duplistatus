# डेवलपमेंट संदर्भ {/* #development-reference */}

## कोड संगठन {/* #code-organisation */}

- **Components**: `src/components/` सबडायरेक्टरी के साथ:
  - `ui/` - shadcn/ui घटक और पुन: प्रयोज्य UI तत्व
  - `dashboard/` - डैशबोर्ड-विशिष्ट घटक
  - `settings/` - सेटिंग्स पृष्ठ घटक
  - `server-details/` - सर्वर विवरण पृष्ठ घटक
- **API Routes**: `src/app/api/` RESTful एंडपॉइंट संरचना के साथ (देखें [API Reference](../api-reference/overview))
- **Database**: better-sqlite3 के साथ SQLite, `src/lib/db-utils.ts` में यूटिलिटीज, `src/lib/db-migrations.ts` में माइग्रेशन
- **Types**: `src/lib/types.ts` में TypeScript इंटरफेस
- **Configuration**: `src/lib/default-config.ts` में डिफ़ॉल्ट कॉन्फ़िगरेशन
- **Cron Service**: `src/cron-service/` (dev पर पोर्ट 8667, prod पर 9667 पर चलता है)
- **Scripts**: `scripts/` डायरेक्टरी में यूटिलिटी स्क्रिप्ट्स
- **Security**: `src/lib/csrf-middleware.ts` में CSRF सुरक्षा, संरक्षित एंडपॉइंट्स के लिए `withCSRF` मिडलवेयर का उपयोग करें

## परीक्षण और डिबगिंग {/* #testing--debugging */}

- टेस्ट डेटा जनरेशन: `pnpm generate-test-data --servers=N`
- नोटिफिकेशन परीक्षण: `/api/notifications/test` एंडपॉइंट
- क्रॉन हेल्थ चेक: `curl http://localhost:8667/health` या `curl http://localhost:8666/api/cron/health`
- अतिदेय (Overdue) बैकअप परीक्षण: **सेटिंग्स → बैकअप मॉनिटरिंग** (**परीक्षण अतिदेय (Overdue) बैकअप**), या प्रमाणीकरण के साथ `POST /api/notifications/check-overdue`
- डेवलपमेंट मोड: वर्बोज़ लॉगिंग और JSON फ़ाइल स्टोरेज
- डेटाबेस रखरखाव: सफाई कार्यों के लिए रखरखाव मेनू का उपयोग करें
- प्री-चेक: स्टार्टअप समस्याओं के निवारण के लिए `scripts/pre-checks.sh`

## डेवलपमेंट संदर्भ {/* #development-references */}

- API एंडपॉइंट्स: देखें [API Reference](../api-reference/overview)
- डेटाबेस स्कीमा: देखें [Database Schema](database)
- डेटाबेस संचालन के लिए `src/lib/db-utils.ts` में पैटर्न का पालन करें

## फ्रेमवर्क और लाइब्रेरीज़ {/* #frameworks--libraries */}

:::info
सटीक संस्करणों के लिए, देखें [`package.json`](https://github.com/wsj-br/duplistatus/blob/master/package.json) (`dependencies`, `devDependencies`, `engines`, और `packageManager`)। नीचे दी गई सूची जानबूझकर संस्करण-मुक्त रखी गई है ताकि यह डिपेंडेंसी अपग्रेड के दौरान सटीक बनी रहे।
:::

### रनटाइम और पैकेज प्रबंधन {/* #runtime--package-management */}
- Node.js (देखें `engines.node`)
- pnpm (`preinstall` स्क्रिप्ट के माध्यम से लागू; देखें `engines.pnpm` / `packageManager`)

### कोर फ्रेमवर्क और लाइब्रेरीज़ {/* #core-frameworks--libraries */}
- Next.js (App Router)
- React और React-DOM
- Radix UI (`@radix-ui/react-*` प्रिमिटिव्स)
- Tailwind CSS v4 + tailwindcss-animate
- better-sqlite3
- Recharts, react-day-picker, react-hook-form, react-datepicker
- lucide-react, clsx, class-variance-authority
- date-fns, uuid
- bcrypt
- express (क्रॉन सर्विस), node-cron
- nodemailer, qrcode
- `@css-inline/css-inline` (ईमेल CSS इनलाइनिंग)
- ai-i18n-tools, i18next, react-i18next (UI + दस्तावेज़ अनुवाद पाइपलाइन)

### टाइप चेकिंग और लिंटिंग {/* #type-checking--linting */}
- TypeScript (सख्त मोड)
- TSX (TypeScript स्क्रिप्ट चलाने के लिए)
- ESLint (फ्लैट कॉन्फ़िगरेशन `eslint.config.mjs` + `eslint-config-next`; `pnpm lint` → `eslint .` के माध्यम से चलाएं)
- webpack

### बिल्ड और डिप्लॉयमेंट {/* #build--deployment */}
- Next.js स्टैंडअलोन आउटपुट (`output: 'standalone'`) जिसमें कंटेनर एंट्रीपॉइंट `server.js` से शुरू होता है। Docker रनटाइम इमेज के लिए फ़ाइल ट्रेसिंग अभी भी चलती है; `next.config.ts` में `outputFileTracingExcludes` केवल-बिल्ड पैकेज (webpack, SWC कंपाइलर नेटिव्स, esbuild, CSS मिनिफ़ायर) और नॉन-Linux `better-sqlite3` प्रीबिल्ड और css-inline बाइनरी को हटा देता है। `@swc/helpers`, `sharp`, Linux sqlite प्रीबिल्ड, या Linux css-inline नेटिव्स को बाहर न करें।
- मल्टी-आर्किटेक्चर बिल्ड (AMD64, ARM64) के साथ Docker (node:alpine बेस)। इमेज केवल Next.js ऐप को बिल्ड करती है (Docusaurus साइट को नहीं); pnpm संस्करण `package.json` में `packageManager` से लिया गया है
- CI/CD के लिए GitHub क्रियाएं वर्कफ़्लो
- लोगो और चित्रों के लिए Inkscape
- दस्तावेज़ीकरण के लिए Docusaurus
- आइकन के लिए Greenfish Icon Editor

### प्रोजेक्ट कॉन्फ़िगरेशन {/* #project-configuration */}
- `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`
- `pnpm-workspace.yaml`, `components.json` (shadcn/ui)

## सिस्टम फीचर्स {/* #system-features */}

- **Cron Service**: निर्धारित कार्यों के लिए अलग सर्विस, जिसे Docker डिप्लॉयमेंट में `docker-entrypoint.sh` द्वारा शुरू किया जाता है
- **सूचनाएं**: ntfy.sh एकीकरण और SMTP ईमेल (nodemailer), कॉन्फ़िगर करने योग्य टेम्पलेट्स
- **Auto-refresh**: डैशबोर्ड और विवरण पृष्ठों के लिए कॉन्फ़िगर करने योग्य स्वचालित रिफ्रेश करें
