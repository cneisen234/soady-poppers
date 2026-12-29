import Image from "next/image";
import { shop } from "@/lib/soady-poppers";

/** The mascot in its round badge. `alt`: "" where the shop's name stands beside it. */
export function Mascot({ className, alt = "", eager = false }: { className: string; alt?: string; eager?: boolean }) {
  return <Image src="/soady-poppers-logo.webp" alt={alt} width={960} height={960} sizes="96px" loading={eager ? "eager" : "lazy"} className={`shrink-0 rounded-full border-2 object-cover ${className}`} />;
}

/** The mascot and the shop's name, for the header and the footer. */
export function Brand({ inHeader = false }: { inHeader?: boolean }) {
  return (
    <span className={`flex items-center ${inHeader ? "gap-2.5" : "gap-3"}`}>
      <Mascot eager={inHeader} className={inHeader ? "size-11 border-charcoal transition-transform group-hover:scale-105 group-hover:-rotate-6" : "size-14 border-bone"} />
      <span className={inHeader ? "leading-none" : "leading-tight"}>
        <span className={`wordmark block whitespace-nowrap ${inHeader ? "text-xl md:text-2xl" : "text-2xl"}`}>{shop.name}</span>
        <span className={`block font-display font-bold whitespace-nowrap uppercase ${inHeader ? "text-[0.6rem] tracking-[0.22em] text-teal-deep" : "text-[0.68rem] tracking-[0.2em] text-lemon-soft"}`}>Soda Pop Shop</span>
      </span>
    </span>
  );
}
