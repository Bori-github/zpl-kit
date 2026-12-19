const COPY_FAILED = '브라우저에서 클립보드 접근을 허용하지 않아 복사할 수 없습니다.';

/** 성공 시 null, 실패 시 오류 문구 반환 */
export async function copyText(text: string): Promise<string | null> {
  try {
    await navigator.clipboard.writeText(text);
    return null;
  } catch {
    return COPY_FAILED;
  }
}
