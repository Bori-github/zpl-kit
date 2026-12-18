import type { ChildLabelNode, LabelRootNode } from '@zpl-kit/zpl-core';
import type { ZplComment } from './parse-zpl';

interface ParsedLabel {
  label: LabelRootNode;
  comments: ZplComment[];
}

const PRINT_WIDTH = 140;

const fits = (line: string) => line.length <= PRINT_WIDTH;

const entries = (props: object) =>
  Object.entries(props).filter(([, value]) => value !== undefined) as [string, unknown][];

function literal(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(literal).join(', ')}]`;
  if (typeof value !== 'string') return String(value);
  const body = JSON.stringify(value).slice(1, -1).replace(/\\"/g, '"').replace(/'/g, "\\'");
  return `'${body}'`;
}

// index가 children.length인 ^FX는 마지막 자식 뒤에 배치
function withComments(
  { label, comments }: ParsedLabel,
  child: (node: ChildLabelNode) => string[],
  comment: (text: string) => string
): string[] {
  const lines: string[] = [];
  for (let i = 0; i <= label.children.length; i++) {
    for (const c of comments) if (c.index === i) lines.push(comment(c.text));
    if (i < label.children.length) lines.push(...child(label.children[i]));
  }
  return lines;
}

const properties = (props: object) =>
  entries(props).map(([key, value]) => `${key}: ${literal(value)}`);

function objectLines(indent: string, head: string, items: string[], tail: string): string[] {
  const line = `${indent}${head}{ ${items.join(', ')} }${tail}`;
  if (fits(line)) return [line];
  return [`${indent}${head}{`, ...items.map((item) => `${indent}  ${item},`), `${indent}}${tail}`];
}

function coreChild(node: ChildLabelNode): string[] {
  const items = properties(node.props);
  const line = `    { type: '${node.type}', props: { ${items.join(', ')} } },`;
  if (fits(line)) return [line];
  return [
    '    {',
    `      type: '${node.type}',`,
    ...objectLines('      ', 'props: ', items, ','),
    '    },',
  ];
}

export function toZplCoreCode(parsed: ParsedLabel): string {
  const children = withComments(parsed, coreChild, (text) => `    // ${text}`);
  return [
    "import { renderLabel } from '@zpl-kit/zpl-core';",
    '',
    'const zpl = renderLabel({',
    "  type: 'label',",
    ...objectLines('  ', 'props: ', properties(parsed.label.props), ','),
    ...(children.length > 0 ? ['  children: [', ...children, '  ],'] : ['  children: [],']),
    '});',
    '',
  ].join('\n');
}

const componentName = (type: string) => type[0].toUpperCase() + type.slice(1);

// JSX 문자열 속성은 이스케이프 문자를 처리하지 않고 &로 시작하는 HTML 엔티티를 해석
const attributes = (props: object) =>
  entries(props).map(([key, value]) => {
    if (value === true) return key;
    if (typeof value === 'string' && !/["&\r\n]/.test(value)) return `${key}="${value}"`;
    return `${key}={${literal(value)}}`;
  });

// JSX 텍스트의 {, }, <, >는 문법 기호, &는 HTML 엔티티 시작. 줄바꿈이 섞인 앞뒤 공백은 제거됨
function jsxText(text: string, ownLine: boolean): string {
  const plain = text !== '' && !/[{}<>&\r\n]/.test(text) && !(ownLine && text !== text.trim());
  return plain ? text : `{${literal(text)}}`;
}

function tagLines(indent: string, name: string, attrs: string[], end: '>' | '/>'): string[] {
  const line = `${indent}<${[name, ...attrs].join(' ')}${end === '/>' ? ' />' : '>'}`;
  if (fits(line)) return [line];
  return [`${indent}<${name}`, ...attrs.map((attr) => `${indent}  ${attr}`), `${indent}${end}`];
}

function reactChild(node: ChildLabelNode): string[] {
  const name = componentName(node.type);
  const { text, ...rest } = node.props as { text?: string };
  const attrs = attributes(rest);
  if (text === undefined) return tagLines('    ', name, attrs, '/>');
  const line = `    <${[name, ...attrs].join(' ')}>${jsxText(text, false)}</${name}>`;
  if (fits(line)) return [line];
  return [...tagLines('    ', name, attrs, '>'), `      ${jsxText(text, true)}`, `    </${name}>`];
}

export function toReactZplCode(parsed: ParsedLabel): string {
  const names = [
    ...new Set(['ZplLabel', ...parsed.label.children.map((c) => componentName(c.type))]),
  ];
  names.sort();
  const attrs = attributes(parsed.label.props);
  const children = withComments(
    parsed,
    reactChild,
    (text) => `    {/* ${text.replace(/\*\//g, '* /')} */}`
  );
  return [
    `import { ${names.join(', ')} } from '@zpl-kit/react-zpl';`,
    '',
    'const label = (',
    ...(children.length > 0
      ? [...tagLines('  ', 'ZplLabel', attrs, '>'), ...children, '  </ZplLabel>']
      : tagLines('  ', 'ZplLabel', attrs, '/>')),
    ');',
    '',
    'const zpl = ZplLabel.print(label);',
    '',
  ].join('\n');
}
