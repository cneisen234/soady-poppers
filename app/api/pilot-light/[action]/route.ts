// What Pilot Light asks of this site (site-actions.json); the site module checks that each request is really its own.

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { isOrderUpdate, notifyOrderStatus } from "@/lib/notifications";
import { pilotLightRoute, SiteActionRefused, type SiteActionRequest } from "@/lib/pilot-light";

/** Emails the customer about their order's new status. The owner reads the answer after "Your website …". */
async function orderStatus({ operation, id, to }: SiteActionRequest) {
  if (operation !== "status" || !id) throw new SiteActionRefused("this action is for order status changes");
  if (typeof to !== "string" || !isOrderUpdate(to)) return { message: "sent no email (there's none for that status)" };
  const [order] = await db.select({ orderId: orders.shortId, customerName: orders.customerName, customerEmail: orders.customerEmail }).from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) throw new SiteActionRefused("that order isn't on the website");
  const { customerEmail } = order;
  if (!customerEmail) return { message: "didn't email the customer: they didn't leave an email address" };
  if (!(await notifyOrderStatus({ ...order, customerEmail, status: to }))) throw new SiteActionRefused("the email couldn't be sent");
  return { message: `emailed the customer that their order is ${to === "ready" ? "ready" : "out for delivery"}` };
}

export const POST = pilotLightRoute({ "order-status": orderStatus });
