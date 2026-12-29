import { Button } from "../Button";
import Message from "../Message";
import { Actions } from "../Page";

/** In place of the shop and the checkout while online ordering is off. */
export default function Paused({ message }: { message: string }) {
  return (
    <Message
      framed
      title="Ordering is paused"
      above={
        <p aria-hidden="true" className="mb-2 text-5xl">
          🥤
        </p>
      }
    >
      <p className="mt-3 mb-7 text-lg text-ash">{message}</p>
      <Actions middle>
        <Button look="line" href="/menu">
          Browse the menu
        </Button>
        <Button href="/visit">Hours &amp; directions</Button>
      </Actions>
    </Message>
  );
}
