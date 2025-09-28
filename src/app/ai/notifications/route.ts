
import { nextHandler } from '@genkit-ai/next';
import { defineFlow } from 'genkit';
import { z } from 'zod';
import { ai } from '@/ai/genkit';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { initializeApp, getApps, App } from 'firebase-admin/app';

// Initialize Firebase Admin SDK
let adminApp: App;
if (!getApps().length) {
  adminApp = initializeApp();
} else {
  adminApp = getApps()[0];
}

const db = getFirestore(adminApp);
const fcm = getMessaging(adminApp);

const NotificationRequestSchema = z.object({
  studentId: z.string(),
  title: z.string(),
  body: z.string(),
});

export const sendNotificationFlow = ai.defineFlow(
  {
    name: 'sendNotificationFlow',
    inputSchema: NotificationRequestSchema,
    outputSchema: z.object({ success: z.boolean(), message: z.string() }),
  },
  async ({ studentId, title, body }) => {
    try {
      const studentDoc = await db.collection('students').doc(studentId).get();
      if (!studentDoc.exists) {
        return { success: false, message: 'Student not found.' };
      }

      const studentData = studentDoc.data();
      const token = studentData?.fcmToken;

      if (!token) {
        return { success: false, message: 'Student does not have a notification token.' };
      }

      const message = {
        notification: { title, body },
        token,
      };

      const response = await fcm.send(message);
      console.log('Successfully sent message:', response);
      return { success: true, message: `Notification sent to ${studentId}` };
    } catch (error: any) {
      console.error('Error sending message:', error);
      return { success: false, message: error.message || 'Failed to send notification.' };
    }
  }
);


export const POST = nextHandler();
