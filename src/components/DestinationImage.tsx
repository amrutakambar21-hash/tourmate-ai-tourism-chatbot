import { useState } from 'react';
import { Compass } from 'lucide-react';

interface DestinationImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function DestinationImage({
  src,
  alt,
  fallbackTitle,
  className = 'w-full h-full object-cover',
}: DestinationImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0E7C5B] via-[#136F78] to-[#0284C7] text-white p-4 text-center ${className}`}
      >
        <Compass className="w-7 h-7 mb-2 opacity-90" aria-hidden="true" />
        <span className="font-semibold text-sm tracking-tight">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
