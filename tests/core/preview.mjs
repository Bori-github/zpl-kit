// Labelary API로 라벨 목록 파일의 라벨을 렌더링해 PNG와 경고 확인. 경고나 HTTP 오류가 있으면 exit 1
// 사용: pnpm --filter @zpl-kit/tests-core preview <라벨 목록 파일.mjs> <출력 폴더>
//   라벨 목록 파일 default export: { [이름]: { children: ChildLabelNode[] } | { zpl: string, index?: number } }
//   children: 599x399 도트 라벨로 renderLabel. zpl: 직접 조립한 ZPL, index: 확인할 라벨 순번(0부터)
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { renderLabel } from '@zpl-kit/zpl-core';

const [casesPath, outDir] = process.argv.slice(2);
if (!casesPath || !outDir) {
  console.error('사용: pnpm --filter @zpl-kit/tests-core preview <라벨 목록 파일.mjs> <출력 폴더>');
  process.exit(1);
}

const { default: cases } = await import(pathToFileURL(resolve(casesPath)).href);
mkdirSync(outDir, { recursive: true });

// playground 기본값(apps/playground/src/pages/playground/model/label-settings.ts)
const DPMM = 8;
const WIDTH_INCH = 75 / 25.4;
const HEIGHT_INCH = 50 / 25.4;
// 8dpmm은 203dpi. Labelary 라벨 도트 수 = floor(인치 × 203) = 599x399
const DOTS_PER_INCH = 203;
const LABEL = {
  width: Math.floor(WIDTH_INCH * DOTS_PER_INCH),
  height: Math.floor(HEIGHT_INCH * DOTS_PER_INCH),
};
const LABELARY_SIZE = `${WIDTH_INCH}x${HEIGHT_INCH}`;
// 연속 요청 시 429 응답 방지용 간격
const REQUEST_INTERVAL_MS = 1000;

let failed = false;
for (const [index, [name, testCase]] of Object.entries(cases).entries()) {
  if (index > 0) await new Promise((r) => setTimeout(r, REQUEST_INTERVAL_MS));

  const zpl =
    testCase.zpl ?? renderLabel({ type: 'label', props: LABEL, children: testCase.children });
  writeFileSync(join(outDir, `${name}.zpl`), zpl);

  const res = await fetch(
    `https://api.labelary.com/v1/printers/${DPMM}dpmm/labels/${LABELARY_SIZE}/${testCase.index ?? 0}/`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Linter': 'On' },
      body: zpl,
    }
  );
  const warnings = res.headers.get('x-warnings');

  if (res.ok) writeFileSync(join(outDir, `${name}.png`), Buffer.from(await res.arrayBuffer()));
  if (!res.ok || warnings) failed = true;

  console.log(`${name}: HTTP ${res.status}`);
  console.log(`  ZPL: ${zpl}`);
  if (warnings) console.log(`  X-Warnings: ${warnings}`);
  if (!res.ok) console.log(`  오류: ${await res.text()}`);
}

process.exit(failed ? 1 : 0);
