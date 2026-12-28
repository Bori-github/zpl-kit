// zpl-core, react-zpl, docs 등록 누락 검사. 누락 시 exit 1
//   - zpl-core 노드 종류의 react-zpl 컴포넌트 (dependency-direction.md)
//   - zpl-core render 함수, react-zpl 컴포넌트의 API 문서 페이지
//   - docs 섹션의 _nav.json, _meta.json 등록, .mdx 확장자 (docs/AGENTS.md)
//   - 에이전트 지침 문서의 저장소 경로, pnpm 스크립트 존재
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

process.chdir(join(import.meta.dirname, '..'));

// CRLF → LF 정규화
const read = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const errors = [];

const docsRoot = 'docs/docs';
// public: Rspress 정적 파일 디렉터리. 문서 섹션 아님
const publicDir = join(docsRoot, 'public');
// 외부 링크 묶음 등 link 없는 항목 제외
const navLinks = JSON.parse(read(join(docsRoot, '_nav.json')))
  .map((item) => item.link)
  .filter(Boolean);
for (const section of readdirSync(docsRoot, { withFileTypes: true })) {
  if (
    section.isDirectory() &&
    join(docsRoot, section.name) !== publicDir &&
    !navLinks.some((link) => link.startsWith(`/${section.name}/`))
  ) {
    errors.push(`${docsRoot}/_nav.json: ${section.name} 미등록`);
  }
}

const sectionDirs = readdirSync(docsRoot, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => join(entry.parentPath, entry.name))
  .filter((dir) => dir !== publicDir && !dir.startsWith(`${publicDir}/`));

for (const dir of sectionDirs) {
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const { name } of entries) {
    if (name.endsWith('.md')) errors.push(`${dir}/${name}: .md 대신 .mdx 사용`);
  }
  if (!existsSync(join(dir, '_meta.json'))) {
    errors.push(`${dir}: _meta.json 없음`);
    continue;
  }
  const listed = JSON.parse(read(join(dir, '_meta.json')))
    .map((entry) => (typeof entry === 'string' ? entry : entry.name))
    .filter(Boolean);
  // index: 섹션 랜딩 페이지. _meta.json 등록 제외
  const actual = entries
    .filter((entry) => entry.isDirectory() || entry.name.endsWith('.mdx'))
    .map((entry) => entry.name.replace(/\.mdx$/, ''))
    .filter((name) => name !== 'index');

  for (const name of actual)
    if (!listed.includes(name)) errors.push(`${dir}/_meta.json: ${name} 미등록`);
  for (const name of listed)
    if (!actual.includes(name)) errors.push(`${dir}/_meta.json: ${name} 파일 없음`);
}

// `a as b`는 b, `type X`는 제외. `export *`는 대상 추출 불가로 오류
function exportedNames(indexPath) {
  const source = read(indexPath);
  if (/^export \*/m.test(source)) errors.push(`${indexPath}: export * 대신 이름 지정 export 사용`);
  return [...source.matchAll(/^export \{([^}]+)\} from/gm)].flatMap(([, names]) =>
    names
      .split(',')
      .map((name) => name.trim())
      .filter((name) => name && !name.startsWith('type '))
      .map((name) => name.split(/\s+as\s+/).pop())
  );
}

// 코드 펜스 내부 `#` 줄 제외
function pageHeadings(dir) {
  return readdirSync(dir)
    .filter((name) => name.endsWith('.mdx'))
    .flatMap(
      (name) =>
        read(join(dir, name))
          .replace(/^```[\s\S]*?^```/gm, '')
          .match(/^#{1,3} .+$/gm) ?? []
    )
    .join('\n');
}

const apiDocs = [
  {
    names: exportedNames('apps/zpl-core/src/index.ts').filter((name) => /^render[A-Z]/.test(name)),
    dir: 'docs/docs/guide/zpl-core-api',
  },
  {
    names: exportedNames('apps/react-zpl/src/components/index.ts'),
    dir: 'docs/docs/guide/react-zpl-api',
  },
];

for (const { names, dir } of apiDocs) {
  const headings = pageHeadings(dir);
  for (const name of names) {
    if (!new RegExp(`\\b${name}\\b`).test(headings))
      errors.push(`${dir}: ${name} 문서 페이지 제목 없음`);
  }
}

const nodePath = 'apps/zpl-core/src/label/node.ts';
const nodeUnion = read(nodePath).match(/export type ChildLabelNode =\n((?:\s*\|.*\n)+)/)?.[1] ?? '';
const nodeTypes = [...nodeUnion.matchAll(/type: '(\w+)'/g)].map(([, type]) => type);
// 0개면 검사 무력화. 유니온 선언 형식 변경 시 정규식 수정
if (nodeTypes.length === 0) errors.push(`${nodePath}: ChildLabelNode 노드 종류를 찾지 못함`);

const componentsDir = 'apps/react-zpl/src/components';
const registered = readdirSync(componentsDir, { recursive: true })
  .filter((path) => /\.tsx?$/.test(path))
  .flatMap((path) =>
    [...read(join(componentsDir, path)).matchAll(/registerToNode\([\s\S]*?type: '(\w+)'/g)].map(
      ([, type]) => type
    )
  );

for (const type of nodeTypes) {
  if (!registered.includes(type))
    errors.push(`${componentsDir}: 노드 종류 ${type}의 컴포넌트 없음`);
}

const gitFiles = (...patterns) =>
  execFileSync('git', ['ls-files', ...patterns], { encoding: 'utf8' })
    .split('\n')
    .filter(Boolean);
const scriptsOf = (packageJsonPath) =>
  existsSync(packageJsonPath) ? (JSON.parse(read(packageJsonPath)).scripts ?? {}) : {};
const scriptsByName = Object.fromEntries(
  gitFiles('*package.json').map((path) => [JSON.parse(read(path)).name, scriptsOf(path)])
);
// pnpm 내장 명령은 package.json scripts 검사 대상에서 제외
const pnpmBuiltins = ['add', 'dlx', 'exec', 'install', 'run'];
// 저장소 최상위 폴더로 시작하는 경로만 검사해 브랜치, 태그 이름과 패키지 내부 상대 경로의 오탐 방지
const repoPath = /^(?:apps|docs|scripts|tests|\.claude|\.lefthook)\/[^\s*<>{}$:#]*$/;
const versionTag = /\/v[\dX]+\./;
// 빌드 결과물이나 로컬 설치 폴더 등은 clone 직후 존재하지 않으므로 Git에서 무시되는 경로는 제외
const isIgnored = (path) => {
  try {
    execFileSync('git', ['check-ignore', '-q', path]);
    return true;
  } catch {
    return false;
  }
};

for (const doc of gitFiles('*AGENTS.md', '.claude/skills/*/SKILL.md', '.claude/rules/*.md')) {
  const docDir = dirname(doc);
  // 루트 또는 문서가 속한 패키지의 scripts를 검사
  const localScripts = { ...scriptsOf('package.json'), ...scriptsOf(join(docDir, 'package.json')) };
  const inlineCodes = read(doc)
    .replace(/^```[\s\S]*?^```/gm, '')
    .matchAll(/`([^`\n]+)`/g);

  for (const [, code] of inlineCodes) {
    if (repoPath.test(code) && !versionTag.test(code)) {
      const candidates = [code, join(docDir, code)];
      // 존재하지 않는 경로는 폴더 패턴에 맞춰 끝에 `/`를 붙여 추가 확인
      if (!candidates.some((path) => existsSync(path) || isIgnored(path) || isIgnored(`${path}/`)))
        errors.push(`${doc}: 경로 ${code} 없음`);
    }
    for (const command of code.split(/\s*&&\s*/)) {
      const [, filter, script] = command.match(/^pnpm (?:--filter (\S+) )?(\S+)/) ?? [];
      if (!script || pnpmBuiltins.includes(script) || filter?.includes('*')) continue;
      const scripts = filter ? scriptsByName[filter] : localScripts;
      if (!scripts || !(script in scripts)) errors.push(`${doc}: 스크립트 ${command} 없음`);
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
