import type { LibraryBookResult, LoanStatus } from "@/domain/library";

// 인증키 발급 전 개발·사용성 테스트용 예시 데이터다.
// 도서관 위치, 거리, 소장·대출 상태는 실제 값이 아니다.
const DATA_LABEL = "개발용 예시 데이터";

type MockLibrary = Pick<
  LibraryBookResult,
  | "libraryName"
  | "address"
  | "distanceKm"
  | "walkingMinutes"
  | "transitMinutes"
  | "latitude"
  | "longitude"
>;

const libraries = {
  "busan-bujeon": {
    libraryName: "부산광역시립부전도서관",
    address: "부산광역시 부산진구 부전동",
    distanceKm: 1.1,
    walkingMinutes: 14,
    transitMinutes: 9,
    latitude: 35.1578,
    longitude: 129.0589,
  },
  "busan-citizen": {
    libraryName: "부산광역시립시민도서관",
    address: "부산광역시 부산진구 월드컵대로 462",
    distanceKm: 2.4,
    walkingMinutes: 31,
    transitMinutes: 18,
    latitude: 35.1732,
    longitude: 129.0553,
  },
  "busan-yeonsan": {
    libraryName: "부산광역시립연산도서관",
    address: "부산광역시 연제구 연산동",
    distanceKm: 3.6,
    walkingMinutes: 47,
    transitMinutes: 22,
    latitude: 35.1852,
    longitude: 129.0817,
  },
  "busan-gudeok": {
    libraryName: "부산광역시립구덕도서관",
    address: "부산광역시 서구 동대신동",
    distanceKm: 4.3,
    walkingMinutes: 56,
    transitMinutes: 27,
    latitude: 35.1095,
    longitude: 129.0178,
  },
  "busan-myeongjang": {
    libraryName: "부산광역시립명장도서관",
    address: "부산광역시 동래구 명장동",
    distanceKm: 6.1,
    walkingMinutes: 79,
    transitMinutes: 33,
    latitude: 35.2041,
    longitude: 129.1043,
  },
  "busan-central": {
    libraryName: "부산도서관",
    address: "부산광역시 사상구 사상로310번길 33",
    distanceKm: 6.8,
    walkingMinutes: 84,
    transitMinutes: 36,
    latitude: 35.1781,
    longitude: 128.9898,
  },
  "busan-seodong": {
    libraryName: "부산광역시립서동도서관",
    address: "부산광역시 금정구 서동",
    distanceKm: 7.5,
    walkingMinutes: 97,
    transitMinutes: 38,
    latitude: 35.2189,
    longitude: 129.1032,
  },
  "busan-saha": {
    libraryName: "부산광역시립사하도서관",
    address: "부산광역시 사하구",
    distanceKm: 8.9,
    walkingMinutes: 115,
    transitMinutes: 42,
    latitude: 35.0998,
    longitude: 128.9745,
  },
  "busan-gupo": {
    libraryName: "부산광역시립구포도서관",
    address: "부산광역시 북구 구포동",
    distanceKm: 9.4,
    walkingMinutes: 122,
    transitMinutes: 44,
    latitude: 35.2087,
    longitude: 129.0036,
  },
  "busan-haeundae": {
    libraryName: "부산광역시립해운대도서관",
    address: "부산광역시 해운대구 양운로 183",
    distanceKm: 10.2,
    walkingMinutes: 126,
    transitMinutes: 48,
    latitude: 35.1745,
    longitude: 129.1763,
  },
  "busan-bansong": {
    libraryName: "부산광역시립반송도서관",
    address: "부산광역시 해운대구 반송동",
    distanceKm: 11.8,
    walkingMinutes: 150,
    transitMinutes: 55,
    latitude: 35.2268,
    longitude: 129.1566,
  },
} satisfies Record<string, MockLibrary>;

type LibraryId = keyof typeof libraries;

// 사용성 테스트 페르소나(oss-week13-Lean-Startup)가 찾는 책을 포함한다.
// 가장 가까운 도서관이 대출 중인 경우를 일부러 섞어, 정렬 방식에 따라 결과가 달라지게 했다.
const holdings: { bookTitle: string; libraries: [LibraryId, LoanStatus][] }[] = [
  {
    bookTitle: "어린 왕자",
    libraries: [
      ["busan-bujeon", "borrowed"],
      ["busan-citizen", "available"],
      ["busan-gudeok", "available"],
      ["busan-myeongjang", "available"],
      ["busan-central", "borrowed"],
      ["busan-haeundae", "unknown"],
    ],
  },
  {
    bookTitle: "마케팅 관리",
    libraries: [
      ["busan-bujeon", "borrowed"],
      ["busan-citizen", "borrowed"],
      ["busan-central", "available"],
      ["busan-seodong", "available"],
    ],
  },
  {
    // 인기 도서: 대부분 대출 중
    bookTitle: "세이노의 가르침",
    libraries: [
      ["busan-bujeon", "borrowed"],
      ["busan-citizen", "borrowed"],
      ["busan-yeonsan", "borrowed"],
      ["busan-myeongjang", "borrowed"],
      ["busan-central", "borrowed"],
      ["busan-haeundae", "borrowed"],
      ["busan-bansong", "available"],
    ],
  },
  {
    bookTitle: "구름빵",
    libraries: [
      ["busan-citizen", "available"],
      ["busan-gudeok", "borrowed"],
      ["busan-central", "available"],
      ["busan-saha", "available"],
      ["busan-gupo", "available"],
    ],
  },
  {
    bookTitle: "정보처리기사 필기",
    libraries: [
      ["busan-bujeon", "borrowed"],
      ["busan-citizen", "available"],
      ["busan-yeonsan", "borrowed"],
      ["busan-central", "unknown"],
      ["busan-saha", "borrowed"],
      ["busan-gupo", "available"],
    ],
  },
  {
    bookTitle: "전지적 독자 시점 1",
    libraries: [
      ["busan-citizen", "borrowed"],
      ["busan-yeonsan", "available"],
      ["busan-haeundae", "available"],
    ],
  },
  {
    bookTitle: "번역의 탄생",
    libraries: [
      ["busan-citizen", "available"],
      ["busan-gudeok", "borrowed"],
      ["busan-myeongjang", "unknown"],
      ["busan-central", "available"],
    ],
  },
  {
    bookTitle: "한국어 표현 사전",
    libraries: [
      ["busan-citizen", "borrowed"],
      ["busan-central", "available"],
      ["busan-saha", "available"],
    ],
  },
  {
    bookTitle: "징비록",
    libraries: [
      ["busan-bujeon", "borrowed"],
      ["busan-citizen", "available"],
      ["busan-yeonsan", "available"],
      ["busan-gudeok", "available"],
      ["busan-myeongjang", "borrowed"],
    ],
  },
  {
    bookTitle: "사회복지실천론",
    libraries: [
      ["busan-bujeon", "borrowed"],
      ["busan-citizen", "available"],
      ["busan-yeonsan", "unknown"],
      ["busan-central", "available"],
    ],
  },
];

// 앞뒤 공백, 대소문자, 띄어쓰기 차이를 없애 "어린왕자"와 "어린 왕자"를 같게 비교한다.
function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, "");
}

export async function searchMockBooks(
  query: string,
): Promise<LibraryBookResult[]> {
  const normalizedQuery = normalize(query);

  if (!normalizedQuery) {
    return [];
  }

  // 화면이 도서관 단위로 결과를 보여주므로, 검색어에 가장 잘 맞는 책 한 권의 결과만 반환한다.
  // 제목이 정확히 같으면 우선하고, 없으면 검색어를 포함하는 첫 번째 책을 고른다.
  const book =
    holdings.find((item) => normalize(item.bookTitle) === normalizedQuery) ??
    holdings.find((item) => normalize(item.bookTitle).includes(normalizedQuery));

  if (!book) {
    return [];
  }

  // 기본 정렬은 거리순이다. (A/B 실험에서 대출 가능순 변형과 비교할 대조군)
  return book.libraries
    .map(([libraryId, loanStatus]) => ({
      libraryId,
      ...libraries[libraryId],
      bookTitle: book.bookTitle,
      hasBook: true,
      loanStatus,
      dataUpdatedAt: DATA_LABEL,
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
