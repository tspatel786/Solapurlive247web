import { NextResponse } from 'next/server';
import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

// Initialize Firebase Admin SDK if not already initialized
if (!admin.apps.length) {
  try {
    const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || './secrets/firebase-admin.json';
    let credential: admin.ServiceAccount | undefined;
    try {
      // prefer file path if present and readable
      const abs = path.isAbsolute(credPath) ? credPath : path.join(process.cwd(), credPath);
      if (fs.existsSync(abs)) {
        const svcRaw = fs.readFileSync(abs, 'utf8');
        const svc = JSON.parse(svcRaw);
        credential = {
          projectId: svc.project_id,
          clientEmail: svc.client_email,
          privateKey: svc.private_key,
        };
      } else {
        credential = undefined;
      }
    } catch (e) {
      // fallback to application default
      credential = undefined;
    }

    admin.initializeApp({
      credential: credential ? admin.credential.cert(credential) : admin.credential.applicationDefault(),
    });
  } catch (e) {
    // initialization error
    console.error('Firebase admin init failed', e);
  }
}

export async function POST(request: Request) {
  const body = await request.json();
  const { title, body: message, target, tokens, data } = body as any;

  if (!title || !message) {
    return NextResponse.json({ error: 'Missing title or body' }, { status: 400 });
  }

  try {
    const payload: admin.messaging.MulticastMessage | admin.messaging.Message = {
      notification: {
        title,
        body: message,
      },
      data: data || {},
    } as any;

    // send to specific tokens
    if (Array.isArray(tokens) && tokens.length > 0) {
      const multicast: admin.messaging.MulticastMessage = {
        tokens,
        notification: payload.notification,
        data: payload.data as any,
      };
      const result = await admin.messaging().sendMulticast(multicast);
      return NextResponse.json({ status: 'sent', result });
    }

    // send to topic or single target
    if (typeof target === 'string') {
      if (target === 'all') {
        const message: admin.messaging.Message = {
          topic: 'all',
          notification: payload.notification as any,
          data: payload.data as any,
        };
        const res = await admin.messaging().send(message);
        return NextResponse.json({ status: 'sent', result: res });
      }
      if (target.startsWith('category:')) {
        const topic = `category_${target.replace(/^category:/, '')}`;
        const message: admin.messaging.Message = {
          topic,
          notification: payload.notification as any,
          data: payload.data as any,
        };
        const res = await admin.messaging().send(message);
        return NextResponse.json({ status: 'sent', result: res });
      }
      if (target.startsWith('taluka:')) {
        const topic = `taluka_${target.replace(/^taluka:/, '')}`;
        const message: admin.messaging.Message = {
          topic,
          notification: payload.notification as any,
          data: payload.data as any,
        };
        const res = await admin.messaging().send(message);
        return NextResponse.json({ status: 'sent', result: res });
      }

      // fallback: treat target as topic
      const message: admin.messaging.Message = {
        topic: target,
        notification: payload.notification as any,
        data: payload.data as any,
      };
      const res = await admin.messaging().send(message);
      return NextResponse.json({ status: 'sent', result: res });
    }

    return NextResponse.json({ error: 'Missing token or target' }, { status: 400 });
  } catch (err) {
    console.error('FCM send error', err);
    return NextResponse.json({ error: 'FCM send failed', details: String(err) }, { status: 500 });
  }
}
