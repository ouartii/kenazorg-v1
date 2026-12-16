import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";

const tracking = JSON.parse(readFileSync(new URL("./tracking.config.json", import.meta.url), "utf8")) as {
  ga4MeasurementId: string;
  searchConsoleVerification: string;
  googleTagContainerId?: string;
};

// Voegt Search Console-verificatie en (alleen als er een GA4-ID is) gtag met Consent Mode v2 toe.
function trackingPlugin(isPreview: boolean): Plugin {
  return {
    name: "kena-tracking",
    transformIndexHtml(html) {
      let head = "";
      let top = "";
      if (tracking.searchConsoleVerification)
        head += `<meta name="google-site-verification" content="${tracking.searchConsoleVerification}">`;
      // Google-tag (container), direct na <head>; Consent Mode v2 staat standaard op 'geweigerd'
      // en gaat pas aan na akkoord in de cookiemelding.
      const containerId = tracking.googleTagContainerId;
      if (containerId && !isPreview) {
        top += `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});try{if(localStorage.getItem('kena-consent')==='granted')gtag('consent','update',{analytics_storage:'granted'})}catch(e){}gtag('js',new Date());window.__GA_ID='${containerId}'</script><script async src="https://www.googletagmanager.com/gtm.js?id=${containerId}"></script>`;
      }
      if (tracking.ga4MeasurementId && !containerId && !isPreview) {
        const id = tracking.ga4MeasurementId;
        head += `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});try{if(localStorage.getItem('kena-consent')==='granted')gtag('consent','update',{analytics_storage:'granted'})}catch(e){}gtag('js',new Date());gtag('config','${id}',{send_page_view:false});window.__GA_ID='${id}'</script><script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>`;
      }
      return html.replace("<head>", "<head>\n    " + top).replace("<!--tracking-->", head);
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), trackingPlugin(mode === "preview")],
  define: { __PREVIEW__: JSON.stringify(mode === "preview") },
}));
