/** 검색어 검증 결과 */
export type QueryValidation =
  | { ok: true; value: string }
  | { ok: false; message: string };

const MAX_QUERY_LENGTH = 60;

// 한글·영문·숫자, 공백, 그리고 병명에 흔히 쓰이는 기호만 허용
const ALLOWED_CHARS = /^[\p{L}\p{N}\s\-().·/&+’'~]+$/u;
const HAS_LETTER = /\p{L}/u;

/**
 * 사용자가 보낸 검색어를 정리하고 검증한다.
 * - 앞뒤 공백 제거, 연속 공백 1칸으로 축소, 유니코드 NFC 정규화
 * - 1~60자, 제어문자/HTML 불가, 한글·영문 글자 최소 1개 포함
 */
export function validateQuery(raw: unknown): QueryValidation {
  if (typeof raw !== "string") {
    return { ok: false, message: "병명을 입력해 주세요." };
  }

  const value = raw.normalize("NFC").replace(/\s+/g, " ").trim();

  if (!value) {
    return { ok: false, message: "병명을 입력해 주세요. 예: 돌발성 난청" };
  }

  if ([...value].length > MAX_QUERY_LENGTH) {
    return {
      ok: false,
      message: `검색어가 너무 길어요. 병명만 ${MAX_QUERY_LENGTH}자 이내로 입력해 주세요.`,
    };
  }

  if (!ALLOWED_CHARS.test(value)) {
    return {
      ok: false,
      message: "병명에는 한글·영문·숫자와 괄호, 띄어쓰기만 입력할 수 있어요.",
    };
  }

  if (!HAS_LETTER.test(value)) {
    return { ok: false, message: "병명을 한글 또는 영문으로 입력해 주세요." };
  }

  return { ok: true, value };
}
