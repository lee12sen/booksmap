import type { LibraryBookResult, LoanStatus } from "@/domain/library";

// 도서관 결과 정렬 A/B 실험 (oss-week13-Lean-Startup docs/04 참고)
// A: 대출 상태 API 응답 순서 그대로 (대조군)
// B: 대출 가능 → 상태 확인 필요 → 대출 중 순서 (실험군)
export type LibrarySortVariant = "A" | "B";

export const librarySortExperiment = {
  key: "library-sort",
  // 운영 플래그: "true"일 때만 실험을 켠다. 그 외에는 모든 사용자에게 A를 보여주고 이벤트를 기록하지 않는다.
  // 1차 실험에서 유의한 차이가 없어 A를 유지하기로 했으므로 기본값은 꺼짐이다.
  // (oss-week13-Lean-Startup decisions/ADR-004)
  enabled: process.env.NEXT_PUBLIC_EXPERIMENT_ENABLED === "true",
  // 실험 참여 비율(%). 비율 밖의 사용자는 A를 보고 이벤트도 기록하지 않는다.
  rollout: 100,
};

// FNV-1a 해시. 같은 사용자 ID는 항상 같은 값을 얻는다.
function hash(text: string): number {
  let value = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 0x01000193);
  }
  return value >>> 0;
}

// 실험에 참여하지 않으면 null을 반환한다.
export function getLibrarySortVariant(
  userId: string,
): LibrarySortVariant | null {
  const { enabled, key, rollout } = librarySortExperiment;
  if (!enabled) {
    return null;
  }

  // 참여 여부와 그룹 배정에 서로 다른 해시를 써서 두 결정이 엮이지 않게 한다.
  if (hash(`${key}:rollout:${userId}`) % 100 >= rollout) {
    return null;
  }

  return hash(`${key}:variant:${userId}`) % 2 === 0 ? "A" : "B";
}

const statusOrder: Record<LoanStatus, number> = {
  available: 0,
  unknown: 1,
  borrowed: 2,
};

// B는 대출 상태 순서로 정렬하되, 같은 상태 안에서는 원래 순서를 유지한다.
export function sortLibraryResults(
  results: LibraryBookResult[],
  variant: LibrarySortVariant | null,
): LibraryBookResult[] {
  if (variant !== "B") {
    return results;
  }

  return results
    .map((result, index) => ({ result, index }))
    .sort(
      (a, b) =>
        statusOrder[a.result.loanStatus] - statusOrder[b.result.loanStatus] ||
        a.index - b.index,
    )
    .map(({ result }) => result);
}
