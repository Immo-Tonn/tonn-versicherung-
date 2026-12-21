import { TRACKING_ENABLED, TRACKING_GTM_ID } from "@/lib/tracking";
import AdsTrackingEvents from "./AdsTrackingEvents";

/**
 * Advanced Consent Mode v2: dataLayer anlegen und alles auf "denied" setzen (normales Inline-Script, wird beim Parsen ausgeführt, also
 * vor dem GTM-Loader). Das Update bei Einwilligung/Änderung sendet die Google-Consent-Mode-Integration von Usercentrics selbst
 * (gtag("consent","update",…)); hier gibt es dafür bewusst keinen eigenen Code. Ohne diese Integration bleibt alles "denied".
 */
const CONSENT_DEFAULTS = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=window.gtag||gtag;gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",wait_for_update:500});gtag("set","ads_data_redaction",true);`;

const gtmLoader = (id: string) =>
  `(function(w,d,s,l,i){if(/[?&]t=/.test(w.location.search))return;w[l]=w[l]||[];w[l].push({"gtm.start":new Date().getTime(),event:"gtm.js"});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src="https://www.googletagmanager.com/gtm.js?id="+i;f.parentNode.insertBefore(j,f);})(window,document,"script","dataLayer","${id}");`;

/**
 * Google Tag Manager für Google Ads im "Advanced Consent Mode": Der GTM-Loader wird sofort geladen, damit Google den Tag erkennt
 * (Conversion-Messung, Prüfung in Google Ads). Bis zur Einwilligung sowie nach Ablehnung oder Widerruf bleibt alles auf "denied"
 * (siehe CONSENT_DEFAULTS): Die Google-Tags setzen dann keine Cookies und lesen keine Kennungen aus; ads_data_redaction schwärzt
 * Werbe-Klick-Kennungen. Es können cookielose Signale an Google gehen. Das Update auf "granted" sendet die Google-Consent-Mode-
 * Integration von Usercentrics bei Einwilligung. Ohne NEXT_PUBLIC_TRACKING_ENABLED=true und gültige NEXT_PUBLIC_GTM_ID wird nichts
 * ausgegeben. Kein <noscript>-iframe. Auf Seiten mit signiertem Link (?t=…) wird der Tag Manager nicht geladen.
 */
export default function AdsTracking() {
  if (!TRACKING_ENABLED) return null;
  return (
    <>
      <script id="ads-consent-default" dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULTS }} />
      <script id="ads-gtm" dangerouslySetInnerHTML={{ __html: gtmLoader(TRACKING_GTM_ID) }} />
      <AdsTrackingEvents />
    </>
  );
}
