// 실험 이벤트를 기록하는 브라우저 전용 모듈이다.
// 이벤트 핸들러 안에서만 호출한다. (서버 렌더링 중에는 localStorage가 없다)

const USER_ID_KEY = "booksmap:experiment-user-id";
const SOURCE_KEY = "booksmap:experiment-source";
const LOG_KEY = "booksmap:experiment-events";
const MAX_LOCAL_EVENTS = 500;

export type TrafficSource = "real" | "simulation";

export type ExperimentEvent =
  | {
      type: "exposure";
      exposureId: string;
      variant: string;
      isbn13: string;
      resultCount: number;
      availableCount: number;
      failedCount: number;
    }
  | {
      type: "library_select";
      exposureId: string;
      variant: string;
      isbn13: string;
      libraryId: string;
      loanStatus: string;
      rank: number;
      via: "list" | "map";
      msSinceExposure: number;
    };

// 페르소나 시뮬레이션은 ?uid=P01-001&source=simulation 처럼 접속해 사용자와 출처를 고정한다.
// 같은 탭에서 이동해도 유지되도록 sessionStorage에 남긴다.
function readSimulationParams() {
  const params = new URLSearchParams(window.location.search);
  const uid = params.get("uid");
  if (uid) {
    window.sessionStorage.setItem(USER_ID_KEY, uid);
    window.sessionStorage.setItem(SOURCE_KEY, "simulation");
  }
}

export function getExperimentUserId(): string {
  readSimulationParams();

  const simulated = window.sessionStorage.getItem(USER_ID_KEY);
  if (simulated) {
    return simulated;
  }

  // 실제 사용자는 개인정보 없이 브라우저마다 무작위 ID를 한 번 만들어 계속 쓴다.
  let userId = window.localStorage.getItem(USER_ID_KEY);
  if (!userId) {
    userId = crypto.randomUUID();
    window.localStorage.setItem(USER_ID_KEY, userId);
  }
  return userId;
}

function getTrafficSource(): TrafficSource {
  return window.sessionStorage.getItem(SOURCE_KEY) === "simulation"
    ? "simulation"
    : "real";
}

export function createExposureId(): string {
  return crypto.randomUUID();
}

// 노출부터 선택까지 걸린 시간을 재기 위한 단조 증가 시각(ms)
export function markTime(): number {
  return performance.now();
}

export function elapsedSince(start: number): number {
  return Math.round(performance.now() - start);
}

export function trackExperimentEvent(event: ExperimentEvent) {
  const payload = {
    ...event,
    experiment: "library-sort",
    userId: getExperimentUserId(),
    source: getTrafficSource(),
    timestamp: new Date().toISOString(),
  };

  if (process.env.NODE_ENV !== "production") {
    console.info("[experiment]", payload);
  }

  // 서버 수집이 실패해도 브라우저에 사본을 남겨 copy(localStorage...)로 꺼낼 수 있게 한다.
  try {
    const logs: unknown[] = JSON.parse(
      window.localStorage.getItem(LOG_KEY) ?? "[]",
    );
    logs.push(payload);
    window.localStorage.setItem(
      LOG_KEY,
      JSON.stringify(logs.slice(-MAX_LOCAL_EVENTS)),
    );
  } catch {
    // 저장 공간이 가득 차도 화면 동작에는 영향을 주지 않는다.
  }

  // 페이지를 떠나는 중에도 전송되도록 sendBeacon을 우선 사용한다.
  const body = JSON.stringify(payload);
  const sent =
    typeof navigator.sendBeacon === "function" &&
    navigator.sendBeacon(
      "/api/events",
      new Blob([body], { type: "application/json" }),
    );
  if (!sent) {
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => undefined);
  }
}
