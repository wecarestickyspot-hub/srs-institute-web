import { sendNotification, setVapidDetails } from "web-push";
import { prisma } from "@/lib/prisma";

export interface PushNotificationPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

function getVapidConfig() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() || "";
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim() || "";
  const subject =
    process.env.VAPID_SUBJECT?.trim() || "mailto:srsdigitalvision3380@gmail.com";

  if (!publicKey || !privateKey) {
    return null;
  }
  return { publicKey, privateKey, subject };
}

export function isWebPushConfigured(): boolean {
  return Boolean(getVapidConfig());
}

async function deliverToSubscriptions(
  subscriptions: { id: string; endpoint: string; p256dh: string; auth: string }[],
  payload: PushNotificationPayload
): Promise<void> {
  const cfg = getVapidConfig();
  if (!cfg || subscriptions.length === 0) return;

  setVapidDetails(cfg.subject, cfg.publicKey, cfg.privateKey);
  const serialized = JSON.stringify(payload);
  const expiredIds: string[] = [];

  await Promise.allSettled(
    subscriptions.map(async (sub) => {
      try {
        await sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          serialized
        );
      } catch (err: unknown) {
        const statusCode =
          err && typeof err === "object" && "statusCode" in err
            ? Number((err as { statusCode?: unknown }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          expiredIds.push(sub.id);
        } else {
          console.error("Web push delivery error:", err);
        }
      }
    })
  );

  if (expiredIds.length > 0) {
    await prisma.pushSubscription.deleteMany({
      where: { id: { in: expiredIds } },
    });
  }
}

export async function sendPushToCourseStudents(
  courseSlug: string,
  payload: PushNotificationPayload
): Promise<void> {
  try {
    if (!getVapidConfig()) return;
    const subs = await prisma.pushSubscription.findMany({
      where: { role: "STUDENT", courseSlug },
      select: { id: true, endpoint: true, p256dh: true, auth: true },
    });
    await deliverToSubscriptions(subs, payload);
  } catch (error) {
    console.error("sendPushToCourseStudents error:", error);
  }
}

export async function sendPushToStudent(
  studentId: string,
  payload: PushNotificationPayload
): Promise<void> {
  try {
    if (!getVapidConfig()) return;
    const subs = await prisma.pushSubscription.findMany({
      where: { role: "STUDENT", userId: studentId },
      select: { id: true, endpoint: true, p256dh: true, auth: true },
    });
    await deliverToSubscriptions(subs, payload);
  } catch (error) {
    console.error("sendPushToStudent error:", error);
  }
}

export async function sendPushToAllActiveStudents(
  payload: PushNotificationPayload
): Promise<void> {
  try {
    if (!getVapidConfig()) return;
    const subs = await prisma.pushSubscription.findMany({
      where: { role: "STUDENT" },
      select: { id: true, endpoint: true, p256dh: true, auth: true },
    });
    await deliverToSubscriptions(subs, payload);
  } catch (error) {
    console.error("sendPushToAllActiveStudents error:", error);
  }
}
