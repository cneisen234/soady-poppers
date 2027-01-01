import Image from "next/image";
import { bigPoppa } from "@/lib/big-poppa";
import { Button } from "./Button";
import Tape from "./Tape";

/** Its neon logo, on the brick. */
export const PoppasLogo = ({ eager = false }: { eager?: boolean }) => <Image src="/big-poppa/logo.webp" alt="Big Poppa’s Kettle Corn" width={1248} height={1052} sizes="400px" loading={eager ? "eager" : "lazy"} className="bp-logo mx-auto h-auto w-full max-w-68 lg:max-w-100" />;

/** Where one of its bands starts. */
export const PaintEdge = () => <i aria-hidden="true" className="paint-edge" />;

/** Its band on the shop's other pages. */
export function KettleCornBand({ id }: { id?: string }) {
  return (
    <section id={id} className="brick relative scroll-mt-36">
      <PaintEdge />
      <div className="room container mx-auto grid items-center gap-9 text-center lg:grid-cols-2 lg:gap-16 lg:text-left">
        <div className="text-center">
          <p className="bp-marker mb-3 text-2xl">Home of</p>
          <h2>
            <PoppasLogo />
          </h2>
        </div>
        <div>
          <p className="mx-auto max-w-105 text-xl lg:mx-0">{bigPoppa.intro}</p>
          <div className="my-7 grid grid-cols-3 gap-3">
            {bigPoppa.aFew.map((flavor) => (
              <div key={flavor.name} className="even:-rotate-3">
                <Tape flavor={flavor} />
              </div>
            ))}
          </div>
          <Button look="neon" href="/big-poppas">
            See all the flavors
          </Button>
        </div>
      </div>
    </section>
  );
}
