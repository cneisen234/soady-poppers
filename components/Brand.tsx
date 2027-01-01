import Image from "next/image";
import { shop } from "@/lib/soady-poppers";

/** The logo and the shop's name, for the header and the footer. */
export function Brand({ inHeader = false }: { inHeader?: boolean }) {
  return (
    <span className={`flex items-center ${inHeader ? "gap-2" : "gap-3"}`}>
      <Image src="/mark.webp" alt="" width={640} height={640} sizes="72px" loading={inHeader ? "eager" : "lazy"} className={`shrink-0 ${inHeader ? "size-13" : "size-18"}`} />
      <span className={`wordmark leading-normal whitespace-nowrap ${inHeader ? "text-lg min-[22rem]:text-xl sm:text-2xl" : "text-3xl"}`}>{shop.name}</span>
    </span>
  );
}
