// PreToolUse 훅: 빌드 산출물 수정, docs .md 작성 시 exit 2로 차단
import { readFileSync } from 'node:fs';

const filePath = JSON.parse(readFileSync(0, 'utf8')).tool_input?.file_path ?? '';

const rules = [
  [/(^|\/)docs\/doc_build\//, 'docs/doc_build/는 빌드 산출물. 직접 수정 금지 (docs/AGENTS.md)'],
  [/(^|\/)apps\/[^/]+\/dist\//, 'apps/*/dist/는 빌드 산출물. 직접 수정 금지'],
  [/(^|\/)docs\/docs\/.+\.md$/, '문서 파일 확장자는 .mdx. .md 사용 금지 (docs/AGENTS.md)'],
];

for (const [pattern, message] of rules) {
  if (pattern.test(filePath)) {
    console.error(`Blocked: ${message}`);
    process.exit(2);
  }
}
