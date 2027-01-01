import { Button } from "@/components/Button";
import Cup from "@/components/Cup";
import Message from "@/components/Message";
import { Actions } from "@/components/Page";

const Four = () => <span className="font-display text-[clamp(72px,22vw,128px)] leading-none font-bold text-magenta-deep">4</span>;

export default function NotFound() {
  return (
    <Message
      title="This page fizzled out"
      above={
        <>
          {/* The 0 of 404 is an empty cup. */}
          <div aria-hidden="true" className="mb-4 flex items-center justify-center gap-2 sm:gap-3">
            <Four />
            <span className="block w-[clamp(58px,17vw,98px)]">
              <Cup mix={null} />
            </span>
            <Four />
          </div>
          <p className="sr-only">404 — page not found</p>
        </>
      }
    >
      <p className="mt-2 mb-7 text-lg text-ash">We couldn’t find that one. Let’s get you back to the good stuff.</p>
      <Actions middle>
        <Button href="/">Take me home</Button>
        <Button look="line" href="/menu">
          See the menu
        </Button>
      </Actions>
    </Message>
  );
}
