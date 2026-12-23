import type {ClientModule} from '@docusaurus/types';

function preventBrowserTranslate(): void {
  const html = document.documentElement;
  html.setAttribute('translate', 'no');
  html.classList.add('notranslate');
}

if (typeof document !== 'undefined') {
  preventBrowserTranslate();
}

const clientModule: ClientModule = {
  onRouteDidUpdate() {
    preventBrowserTranslate();
  },
};

export default clientModule;
