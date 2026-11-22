import { eq } from "drizzle-orm";

import {
  alertEvent,
  type Database,
  integration,
  notificationDelivery,
  organization,
  user,
} from "../../../platform/postgres";

export const findDelivery = async (database: Database, deliveryId: string) => {
  const [row] = await database
    .select({
      delivery: notificationDelivery,
      event: alertEvent,
      organization: { slug: organization.slug },
      integration,
      user: { email: user.email, alertEmailEnabled: user.alertEmailEnabled },
    })
    .from(notificationDelivery)
    .innerJoin(alertEvent, eq(alertEvent.id, notificationDelivery.eventId))
    .innerJoin(organization, eq(organization.id, alertEvent.organizationId))
    .leftJoin(integration, eq(integration.id, notificationDelivery.integrationId))
    .leftJoin(user, eq(user.id, notificationDelivery.userId))
    .where(eq(notificationDelivery.id, deliveryId))
    .limit(1);

  return row ?? null;
};

export type DeliveryRow = NonNullable<Awaited<ReturnType<typeof findDelivery>>>;
