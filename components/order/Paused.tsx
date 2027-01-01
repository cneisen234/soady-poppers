import { Button } from "../Button";
import Cup from "../Cup";
import Message from "../Message";
import { Actions } from "../Page";

/** In place of the shop and the checkout while online ordering is off. */
export default function Paused({ message }: { message: string }) {
  return (
    <Message
      title="Ordering is paused"
      above={
        <div className="mx-auto mb-4 w-28">
          <Cup mix={null} />
        </div>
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
