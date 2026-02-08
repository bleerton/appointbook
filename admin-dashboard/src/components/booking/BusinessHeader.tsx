import type { PublicBusiness } from '@/types';
import { MapPin, Phone } from 'lucide-react';

interface BusinessHeaderProps {
  business: PublicBusiness;
  minimal?: boolean;
}

export function BusinessHeader({ business, minimal }: BusinessHeaderProps) {
  if (minimal) {
    return (
      <div className="flex items-center gap-4 booking-animate">
        {business.logo ? (
          <img
            src={business.logo}
            alt={business.name}
            className="w-12 h-12 rounded-xl object-cover"
          />
        ) : (
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-sm">
            <span className="text-lg font-semibold text-white">
              {business.name.charAt(0)}
            </span>
          </div>
        )}
        <div>
          <h2 className="booking-display text-xl text-[hsl(20,20%,15%)] dark:text-[hsl(40,20%,92%)]">
            {business.name}
          </h2>
          {business.address && (
            <p className="text-sm text-[hsl(20,10%,50%)] dark:text-[hsl(20,10%,55%)] flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" />
              {business.address}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="text-center py-4 booking-animate">
      {/* Logo with glow effect */}
      <div className="relative inline-block mb-6">
        <div className="absolute inset-0 rounded-2xl bg-emerald-500/20 blur-xl scale-150 opacity-50" />
        {business.logo ? (
          <img
            src={business.logo}
            alt={business.name}
            className="relative w-20 h-20 rounded-2xl object-cover shadow-lg"
          />
        ) : (
          <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg">
            <span className="booking-display text-3xl text-white">
              {business.name.charAt(0)}
            </span>
          </div>
        )}

        {/* Status indicator */}
        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-400 rounded-full border-[3px] border-white dark:border-[hsl(20,12%,11%)] shadow-sm" />
      </div>

      {/* Business name */}
      <h1 className="booking-display text-3xl md:text-4xl text-[hsl(20,20%,12%)] dark:text-[hsl(40,20%,95%)] mb-4">
        {business.name}
      </h1>

      {/* Contact badges */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {business.address && (
          <div className="booking-badge">
            <MapPin className="w-3.5 h-3.5" />
            <span>{business.address}</span>
          </div>
        )}
        {business.phone && (
          <div className="booking-badge">
            <Phone className="w-3.5 h-3.5" />
            <span>{business.phone}</span>
          </div>
        )}
      </div>
    </div>
  );
}
