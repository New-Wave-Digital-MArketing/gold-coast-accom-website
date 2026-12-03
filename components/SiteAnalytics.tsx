import Script from "next/script";
import MetaPixel from "./MetaPixel";

// Existing customer accounts, verified against GA4 and the published GTM container.
// GTM contains Google Ads tags but no GA4 tag, so GA4 is loaded separately.
export default function SiteAnalytics() {
  if (process.env.VERCEL_ENV !== "production") return null;

  return <><MetaPixel /><Script id="gca-analytics" strategy="afterInteractive">{`
    if (window.location.hostname === 'goldcoast-accom.com.au') {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function(){window.dataLayer.push(arguments);};
      window.gtag('js', new Date());
      window.gtag('config', 'G-871KB4KJ7W');
      var ga = document.createElement('script');
      ga.async = true;
      ga.src = 'https://www.googletagmanager.com/gtag/js?id=G-871KB4KJ7W';
      document.head.appendChild(ga);
      window.dataLayer.push({'gtm.start': new Date().getTime(), event:'gtm.js'});
      var gtm = document.createElement('script');
      gtm.async = true;
      gtm.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-T3B35NHW';
      document.head.appendChild(gtm);
      document.addEventListener('click', function(event) {
        var link = event.target instanceof Element ? event.target.closest('a[href]') : null;
        if (!link) return;
        var url = new URL(link.href, window.location.href);
        var name = url.protocol === 'mailto:' ? 'email_click'
          : url.protocol === 'tel:' ? 'phone_click'
          : (url.hostname === 'book.psdirectbooking.com' || url.hostname === 'gold-coast-accommodations.book.psdirectbooking.com' || url.hostname === 'booking.goldcoast-accom.com.au') ? 'booking_handoff' : null;
        if (name) window.gtag('event', name, {
          page_path: window.location.pathname,
          link_domain: url.hostname,
          transport_type: 'beacon'
        });
      });
    }
  `}</Script></>;
}
