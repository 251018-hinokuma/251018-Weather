
import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request) {
  try {
    // Webhookの生データを取得
    const body = await request.text();

    // GitHubから送られる署名を取得
    const signature = request.headers.get("x-hub-signature-256");

    const secret = process.env.WEBHOOK_SECRET;

    if (!secret || !signature) {
      return NextResponse.json(
        { message: "認証情報がありません" },
        { status: 401 }
      );
    }

    // 署名を検証
    const expectedSignature =
      "sha256=" +
      crypto.createHmac("sha256", secret)
        .update(body)
        .digest("hex");

    const signatureBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expectedSignature);

    if (
      signatureBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
    ) {
      return NextResponse.json(
        { message: "署名が一致しません" },
        { status: 401 }
      );
    }

    // イベント名を取得
    const event = request.headers.get("x-github-event");

    const payload = JSON.parse(body);

    console.log("GitHub Event:", event);

    if (event === "push") {
      console.log("Repository:", payload.repository.full_name);
      console.log("Branch:", payload.ref);
      console.log("Pusher:", payload.pusher.name);
    }

    return NextResponse.json({
      message: "Webhook received",
      event: event
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Webhook API is working!"
  });
}