import { useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function OptimizedImage({
  src,
  alt,
  className = '',
  containerClassName = '',
  loading = 'lazy',
  fit = 'cover',
}) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  if (!src || error) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F1E9DC] text-[#285A3F]/50 ${containerClassName} ${className}`}
      >
        <ImageOff className="w-7 h-7 mb-1.5 opacity-60" />
        <span className="text-[11px] font-medium tracking-wide uppercase">
          TALLOW Jar
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F1E9DC] ${containerClassName}`}>
      {!loaded && (
        <div
          className="absolute inset-0 skeleton-shimmer"
          aria-hidden="true"
        />
      )}
      <img
        src={src}
        alt={alt}
        loading={loading}
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        className={`w-full h-full ${
          fit === 'contain' ? 'object-contain' : 'object-cover'
        } transition-all duration-500 ${
          loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
        } ${className}`}
      />
    </div>
  );
}
