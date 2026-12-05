import { appendFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { NextResponse } from "next/server";

// A/B 실험 이벤트를 JSON Lines 파일에 한 줄씩 추가한다.
// 파일 시스템에 쓸 수 있는 서버(로컬 개발, 자체 서버)를 전제로 하며,
// 경로는 EXPERIMENT_EVENTS_FILE로 바꿀 수 있다.
// 실행 중에 쓰는 파일이라 빌드 산출물 추적(turbopack)에서 제외한다.
const eventsFile = resolve(
  /* turbopackIgnore: true */ process.cwd(),
  process.env.EXPERIMENT_EVENTS_FILE ?? ".experiment/events.jsonl",
);

const allowedTypes = new Set(["exposure", "library_select"]);
const MAX_BODY_LENGTH = 4_000;

export async function POST(request: Request) {
  const text = await request.text();
  if (text.length > MAX_BODY_LENGTH) {
    return NextResponse.json({ error: "이벤트가 너무 큽니다." }, { status: 413 });
  }

  let event: Record<string, unknown>;
  try {
    event = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "JSON 형식이 아닙니다." }, { status: 400 });
  }

  if (
    typeof event !== "object" ||
    event === null ||
    !allowedTypes.has(String(event.type)) ||
    typeof event.userId !== "string" ||
    (event.variant !== "A" && event.variant !== "B")
  ) {
    return NextResponse.json(
      { error: "type, userId, variant가 올바르지 않습니다." },
      { status: 400 },
    );
  }

  try {
    await mkdir(dirname(eventsFile), { recursive: true });
    // 클라이언트 시계와 별개로 서버가 받은 시각을 함께 남긴다.
    await appendFile(
      eventsFile,
      `${JSON.stringify({ ...event, receivedAt: new Date().toISOString() })}\n`,
    );
  } catch {
    return NextResponse.json(
      { error: "이벤트를 저장하지 못했습니다." },
      { status: 500 },
    );
  }

  return new NextResponse(null, { status: 204 });
}
