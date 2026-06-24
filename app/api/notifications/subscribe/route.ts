import { NextResponse } from 'next/server';
import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

function initFirebaseAdmin() {
  if (admin.apps.length) return;

  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || './secrets/firebase-admin.json';
  let credential;

  try {
    const abs = path.isAbsolute(credPath) ? credPath : path.join(process.cwd(), credPath);
    if (fs.existsSync(abs)) {
      const svcRaw = fs.readFileSync(abs, 'utf8');
      const svc = JSON.parse(svcRaw);
      credential = {
        projectId: svc.project_id,
        clientEmail: svc.client_email,
        privateKey: svc.private_key,
      };
    }
  } catch (e) {
    credential = undefined;
  }

  admin.initializeApp({
    credential: credential ? admin.credential.cert(credential) : admin.credential.applicationDefault(),
  });
}

initFirebaseAdmin();

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const token = body?.token;
  const topics = Array.isArray(body?.topics) ? body.topics : ['all'];

  if (!token) {
    return NextResponse.json({ error: 'Missing token' }, { status: 400 });
  }

  try {
    const results = [] as any[];
    for (const topic of topics) {
      const response = await admin.messaging().subscribeToTopic([token], topic);
      results.push({ topic, response });
    }

    return NextResponse.json({ status: 'subscribed', results });
  } catch (err) {
    console.error('FCM subscribe error:', err);
    return NextResponse.json({ error: 'Subscription failed', details: String(err) }, { status: 500 });
  }
}
