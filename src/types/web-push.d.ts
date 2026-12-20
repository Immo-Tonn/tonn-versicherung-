// web-push 4 liefert keine Typen mit; hier nur das, was verwendet wird.
declare module "web-push" {
  export function sendNotification(
    subscription: { endpoint: string; keys: { p256dh: string; auth: string } },
    payload?: string,
    options?: { vapidDetails?: { subject: string; publicKey: string; privateKey: string }; TTL?: number; urgency?: "very-low" | "low" | "normal" | "high"; timeout?: number },
  ): Promise<{ statusCode: number }>;
  export function generateVAPIDKeys(): { publicKey: string; privateKey: string };
}
