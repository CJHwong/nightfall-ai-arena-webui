import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const password = process.env.NIGHTFALL_ACCESS_PASSWORD;
  if (!password) {
    const host = request.headers.get("host") ?? "";
    const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:[0-9]+)?$/i.test(host);
    if (isLocal) return NextResponse.next();
    return new NextResponse("Configure authentication for shared access", {
      status: 403,
    });
  }

  const expected = `Basic ${Buffer.from(`nightfall:${password}`).toString("base64")}`;
  const received = request.headers.get("authorization") ?? "";
  const hash = (value: string) => createHash("sha256").update(value).digest();
  if (timingSafeEqual(hash(expected), hash(received)))
    return NextResponse.next();

  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Nightfall"',
      "Cache-Control": "no-store",
    },
  });
}
