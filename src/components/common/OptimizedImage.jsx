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
        className={`flex flex-col items-center justify-center bg-[#EFECE6] text-[#636159] ${containerClassName} ${className}`}
      >
        <ImageOff className="w-6 h-6 mb-1.5 opacity-60" strokeWidth={1.5} />
        <span className="text-[11px] font-medium tracking-wide uppercase">
          TALLOW Jar
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#EFECE6] ${containerClassName}`}>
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
        } transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    </div>
  );
}
