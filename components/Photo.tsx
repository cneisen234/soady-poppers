import Image from "next/image";

const LOOKS = { pink: "photo", teal: "photo photo-teal", bone: "photo photo-bone", big: "photo photo-big", smallPink: "photo photo-small", smallTeal: "photo photo-small photo-teal" };

type Props = {
  look: keyof typeof LOOKS;
  src: string;
  alt: string;
  /** The file's own, so nothing moves when it loads. */
  width: number;
  height: number;
  sizes: string;
  /** On screen as the page opens. */
  eager?: boolean;
  /** Its place, its tilt, or the shape it's cropped to. */
  className?: string;
};

/** A photo in the shop's frame. */
export default function Photo({ look, alt, eager = false, className = "", ...rest }: Props) {
  return <Image {...rest} alt={alt} loading={eager ? "eager" : "lazy"} className={`w-full object-cover ${LOOKS[look]} ${className}`} />;
}
