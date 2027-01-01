import Image from "next/image";
import type { ReactNode } from "react";

type Props = {
  src: string;
  alt: string;
  sizes: string;
  /** On screen as the page opens. */
  eager?: boolean;
  /** The shape it's cropped to, and which part of it shows. */
  shape: string;
  /** Drawn over the photo, inside the frame. */
  children?: ReactNode;
};

/** A photo in the shop's white window frame. */
export default function Photo({ src, alt, sizes, eager = false, shape, children }: Props) {
  return (
    <div className="frame">
      <div className={`relative overflow-hidden ${shape}`}>
        <Image src={src} alt={alt} fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="object-cover object-(--show,50%_50%)" />
        {children}
      </div>
    </div>
  );
}
