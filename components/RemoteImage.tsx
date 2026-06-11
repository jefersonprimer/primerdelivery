import Image from "next/image";

const OPTIMIZED_HOSTS = new Set([
  "images.unsplash.com",
  "res.cloudinary.com",
  "static.deliverymuch.com.br",
]);

function getHostname(src: string) {
  try {
    return new URL(src).hostname;
  } catch {
    return null;
  }
}

type RemoteImageProps = {
  src: string;
  alt: string;
  fill?: boolean;
  className?: string;
  width?: number;
  height?: number;
};

export function RemoteImage({
  src,
  alt,
  fill,
  className,
  width,
  height,
}: RemoteImageProps) {
  const hostname = getHostname(src);
  const useNextImage = hostname !== null && OPTIMIZED_HOSTS.has(hostname);

  if (useNextImage) {
    if (fill) {
      return <Image src={src} alt={alt} fill className={className} />;
    }

    return (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
      />
    );
  }

  if (fill) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className={`absolute inset-0 h-full w-full ${className ?? ""}`}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
    />
  );
}
