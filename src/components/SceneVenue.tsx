import { useState } from 'react';
import { Check, Copy, ExternalLink, MapPin, Navigation, Phone, Car } from 'lucide-react';
import { CONFIRMED_WEDDING, CustomWeddingDetails } from '../data/weddingData';
import {
  WEDDING_VENUE_QUERY,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
} from '../utils/countdown';
import { GoldDivider } from './Ornaments';

export function SceneVenue({
  customDetails,
}: {
  customDetails: CustomWeddingDetails;
}) {
  const [copied, setCopied] = useState(false);
  const embedUrl = buildGoogleMapsEmbedUrl(WEDDING_VENUE_QUERY);
  const directionsUrl = buildGoogleMapsDirectionsUrl(WEDDING_VENUE_QUERY);
  const fullAddress = `${CONFIRMED_WEDDING.venueName}, ${CONFIRMED_WEDDING.venueAddress}`;

  const hasExtras =
    Boolean(customDetails.parkingInfo.trim()) ||
    Boolean(customDetails.nearbyLandmark.trim()) ||
    Boolean(customDetails.contactInfo.trim());

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <section
      id="venue"
      aria-label="Google Maps Venue Location"
      className="relative min-h-[100svh] w-full py-24 sm:py-28 ivory-parchment text-[#2a0810] flex items-center"
    >
      <div className="mx-auto max-w-5xl w-full px-6 sm:px-10">
        <div className="text-center max-w-2xl mx-auto">
          <p className="font-marathi text-lg sm:text-xl text-[#8e1e48]">
            विवाह स्थळ मार्गदर्शक
          </p>
          <h2 className="mt-1.5 font-editorial text-[clamp(1.65rem,3vw,2.4rem)] font-semibold text-[#2a0810]">
            Venue Map &amp; Directions
          </h2>
          <GoldDivider className="my-4" />
          <p className="text-sm text-[#4e212b] flex items-center justify-center gap-2">
            <MapPin className="w-4 h-4 shrink-0 text-[#8e1e48]" aria-hidden="true" />
            <span>{fullAddress}</span>
          </p>
        </div>

        {/* Dedicated Interactive Google Map */}
        <div className="mt-10 border border-[#9f7d23]/55 bg-[#e9dcc4] p-2 sm:p-2.5 shadow-[0_24px_56px_-22px_rgba(42,8,16,0.38)]">
          <iframe
            title="Google Map showing Eternia Banquet Hall, Trimurti Nagar, Nagpur"
            src={embedUrl}
            className="h-[360px] sm:h-[440px] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        {/* Clean Directions & Optional Helper Details */}
        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#2a0810] px-7 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-[#faf3e6] hover:bg-[#450d1a] transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4 text-[#e8cc72]" aria-hidden="true" />
            <span>Get Directions</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-[#9f7d23]/75 px-6 py-3.5 text-xs font-medium tracking-[0.16em] uppercase text-[#2a0810] hover:bg-[#f2e4cc] transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#0f5132]" aria-hidden="true" />
                <span>Address Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy Address</span>
              </>
            )}
          </button>
        </div>

        {hasExtras && (
          <div className="mt-8 pt-6 border-t border-[#9f7d23]/25 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center text-sm">
            {customDetails.parkingInfo.trim() && (
              <div>
                <Car className="w-4 h-4 mx-auto text-[#9f7d23] mb-1.5" aria-hidden="true" />
                <p className="text-[10px] tracking-[0.18em] uppercase text-[#6e3a45]">Parking</p>
                <p className="mt-0.5 text-[#2a0810]">{customDetails.parkingInfo}</p>
              </div>
            )}
            {customDetails.nearbyLandmark.trim() && (
              <div>
                <Navigation className="w-4 h-4 mx-auto text-[#9f7d23] mb-1.5" aria-hidden="true" />
                <p className="text-[10px] tracking-[0.18em] uppercase text-[#6e3a45]">Landmark</p>
                <p className="mt-0.5 text-[#2a0810]">{customDetails.nearbyLandmark}</p>
              </div>
            )}
            {customDetails.contactInfo.trim() && (
              <div>
                <Phone className="w-4 h-4 mx-auto text-[#9f7d23] mb-1.5" aria-hidden="true" />
                <p className="text-[10px] tracking-[0.18em] uppercase text-[#6e3a45]">Contact</p>
                <p className="mt-0.5 text-[#2a0810]">{customDetails.contactInfo}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
