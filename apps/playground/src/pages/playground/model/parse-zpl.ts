import {
  ORIENTATION,
  UTF8_ENCODING,
  createLabelContext,
  renderChildNode,
  renderLabel,
  type ChildLabelNode,
  type LabelCoreProps,
  type LabelRootNode,
} from '@zpl-kit/zpl-core';
import {
  GRAPHIC_COMMANDS,
  buildNode,
  defined,
  opt,
  toInt,
  unless,
  type Command,
  type Field,
} from './zpl-field-to-node';

export interface ZplProblem {
  line: number;
  command: string;
  message: string;
}

export type ParseZplResult =
  | { ok: true; label: LabelRootNode }
  | { ok: false; problems: ZplProblem[] };

const LABEL_COMMANDS = ['^PW', '^LL', '^LH', '^FW', '^CI', '^CF'];
const FIELD_COMMANDS = ['^A', '^FB', '^FR', '^FH', '^FD'];
const KIND_COMMANDS = [...GRAPHIC_COMMANDS, '^BC', '^BE', '^BX', '^BQ'];
const UNCLOSED_FIELD = '^FS로 닫지 않은 필드가 있습니다.';

// ^CF 전원 투입 시 초기값(공식 문서): 글꼴 A, 높이 9, 너비 5
const PRINTER_DEFAULT_FONT = { defaultFontName: 'A', defaultFontHeight: 9, defaultFontWidth: 5 };

// renderLabel이 ^CF를 항상 출력하므로 같은 값이면 생략
const CORE_DEFAULT_FONT = createLabelContext({ width: 1, height: 1 });

function tokenize(zpl: string): Command[] {
  const starts = [...zpl.matchAll(/[\^~]/g)].map((m) => m.index);
  let line = 1;
  let counted = 0;
  return starts.map((start, i) => {
    for (; counted < start; counted++) if (zpl[counted] === '\n') line++;
    let code = zpl.slice(start, start + 3);
    let raw = zpl.slice(start + 3, starts[i + 1] ?? zpl.length);
    // ^A 직후 1글자는 글꼴 이름
    if (code.startsWith('^A') && code !== '^A@') {
      raw = code[2] + raw;
      code = '^A';
    }
    // ZPL은 CR, LF 무시
    raw = raw.replace(/[\r\n]/g, '');
    return { code, raw, args: raw.split(',').map((a) => a.trim()), line };
  });
}

interface LabelBlock {
  commands: Command[];
}

// Labelary 기준: 라벨 밖의 ^XA만 새 라벨 시작. 라벨 밖 연속 명령어는 첫 명령어만 문제로 반환
function splitLabels(commands: Command[]): { blocks: LabelBlock[]; outside: ZplProblem[] } {
  const blocks: LabelBlock[] = [];
  const outside: ZplProblem[] = [];
  let block: LabelBlock | undefined;
  let outsideReported = false;
  for (const cmd of commands) {
    if (!block && cmd.code !== '^XA') {
      if (!outsideReported) {
        const message =
          blocks.length === 0
            ? '^XA 앞에는 명령을 둘 수 없습니다.'
            : '^XZ 뒤에는 명령을 둘 수 없습니다.';
        outside.push({ line: cmd.line, command: cmd.code, message });
      }
      outsideReported = true;
      continue;
    }
    if (!block) {
      block = { commands: [] };
      blocks.push(block);
      outsideReported = false;
    }
    block.commands.push(cmd);
    if (cmd.code === '^XZ') block = undefined;
  }
  return { blocks, outside };
}

function parseLabel(
  { commands }: LabelBlock,
  size: { width: number; height: number },
  lastLine: number
): ParseZplResult {
  const problems: ZplProblem[] = [];
  const children: ChildLabelNode[] = [];
  const childCommands: Omit<ZplProblem, 'message'>[] = [];
  const label: LabelCoreProps = { ...size };
  let started = false;
  let ended = false;
  let hasCf = false;
  let hasCi = false;
  let field: Field | undefined;
  let barcode = { moduleWidth: 2, height: 10 };
  let previousCode: string | undefined;
  const problem = (cmd: Command, message: string) =>
    problems.push({ line: cmd.line, command: cmd.code, message });

  for (const cmd of commands) {
    const { code, args, raw } = cmd;
    const afterComment = previousCode === '^FX';
    previousCode = code;
    if (LABEL_COMMANDS.includes(code)) {
      if (children.some((c) => c.type !== 'comment') || field)
        problem(cmd, '첫 필드 뒤에서 바꾸는 라벨 설정은 지원하지 않습니다.');
      else if (code === '^PW') label.width = Number(args[0]);
      else if (code === '^LL') label.height = Number(args[0]);
      else if (code === '^LH')
        [label.offsetX, label.offsetY] = [unless(toInt(args[0]), 0), unless(toInt(args[1]), 0)];
      else if (code === '^FW') label.labelOrientation = opt(args[0], ORIENTATION.NO_ROTATION);
      else if (code === '^CI') {
        hasCi = true;
        if (raw !== UTF8_ENCODING) label.encoding = args;
      } else if (args.length < 3 || args.some((a) => a === '')) {
        problem(cmd, '^CF는 글꼴, 높이, 너비를 모두 지정해야 합니다.');
      } else {
        hasCf = true;
        const [name, height, width] = [args[0], Number(args[1]), Number(args[2])];
        const { defaultFontName, defaultFontHeight, defaultFontWidth } = CORE_DEFAULT_FONT;
        if (
          name !== defaultFontName ||
          height !== defaultFontHeight ||
          width !== defaultFontWidth
        ) {
          [label.defaultFontName, label.defaultFontHeight, label.defaultFontWidth] = [
            name,
            height,
            width,
          ];
        }
      }
    } else if (FIELD_COMMANDS.includes(code) || KIND_COMMANDS.includes(code)) {
      if (!field) problem(cmd, '^FO 뒤에서만 사용할 수 있습니다.');
      else if (code === '^FR') field.reverse = true;
      else if (code === '^FH') field.hexIndicator = raw || '_';
      else if (code === '^FD') {
        field.data = raw;
      } else if (code === '^A') {
        if (!args[1] || !args[2]) problem(cmd, '^A는 높이와 너비를 모두 지정해야 합니다.');
        else field.font = cmd;
      } else if (code === '^FB') field.block = cmd;
      else if (field.kind) problem(cmd, '한 필드에 그래픽이나 바코드를 둘 이상 둘 수 없습니다.');
      else field.kind = cmd;
    } else if (code === '^XA') {
      if (started) problem(cmd, '^XZ로 라벨을 닫기 전에 ^XA를 둘 수 없습니다.');
      started = true;
    } else if (code === '^XZ') {
      if (field) problem(cmd, UNCLOSED_FIELD);
      field = undefined;
      ended = true;
    } else if (code === '^FX') {
      // 빈 문자열 주석은 renderComment가 거부하므로 노드를 만들지 않음
      if (raw.trim()) {
        children.push({ type: 'comment', props: { text: raw.trim() } });
        childCommands.push({ line: cmd.line, command: code });
      }
    } else if (code === '^BY') {
      barcode = {
        moduleWidth: toInt(args[0]) ?? barcode.moduleWidth,
        height: toInt(args[2]) ?? barcode.height,
      };
    } else if (code === '^FO') {
      if (field) problem(cmd, UNCLOSED_FIELD);
      if (args[2]) problem(cmd, '세 번째 매개변수(정렬)는 지원하지 않습니다.');
      field = { line: cmd.line, x: Number(args[0] || 0), y: Number(args[1] || 0) };
    } else if (code === '^FS') {
      if (!field) {
        // ^FX 바로 뒤의 ^FS는 ^FO가 없어도 허용
        if (!afterComment) problem(cmd, '^FO 없이 필드를 닫았습니다.');
        continue;
      }
      const textOnly = field.kind && (field.font ?? field.block);
      if (textOnly) {
        problem(textOnly, `${textOnly.code}는 텍스트 필드에서만 지원합니다.`);
        field = undefined;
        continue;
      }
      const node = buildNode(field, barcode);
      const location = { line: field.line, command: field.kind?.code ?? '^FD' };
      if (typeof node === 'string') problems.push({ ...location, message: node });
      else {
        children.push(node);
        childCommands.push(location);
      }
      field = undefined;
    } else problem(cmd, '아직 지원하지 않는 명령입니다.');
  }
  if (!ended) {
    if (field) problems.push({ line: field.line, command: '^FO', message: UNCLOSED_FIELD });
    problems.push({ line: lastLine, command: '^XZ', message: '^XZ로 끝나야 합니다.' });
  }
  if (problems.length > 0) return { ok: false, problems };

  // Code 128, EAN-13 해석 줄도 ^CF 기본 글꼴로 인쇄
  const usesDefaultFont = children.some((c) =>
    c.type === 'text' || c.type === 'fieldBlock'
      ? c.props.fontInherit !== false
      : (c.type === 'code128' || c.type === 'ean13') && c.props.interpretationLine !== false
  );
  if (!hasCf && usesDefaultFont) Object.assign(label, PRINTER_DEFAULT_FONT);
  // ^CI 생략 시 프린터 기본값 ^CI0. ASCII 범위 밖 문자가 있을 때만 출력 차이 발생. ^FH 복원 후 데이터로 판단
  const hasNonAscii = children.some(
    (c) =>
      c.type !== 'comment' && /[\u0080-\u{10ffff}]/u.test((c.props as { text?: string }).text ?? '')
  );
  if (!hasCi && hasNonAscii) label.encoding = ['0'];

  const context = createLabelContext(label);
  children.forEach((node, i) => {
    try {
      renderChildNode(node, context);
    } catch (e) {
      problems.push({ ...childCommands[i], message: (e as Error).message });
    }
  });
  try {
    renderLabel({ type: 'label', props: label, children: [] });
  } catch (e) {
    problems.push({ line: 1, command: '^XA', message: (e as Error).message });
  }
  if (problems.length > 0) return { ok: false, problems };
  return { ok: true, label: { type: 'label', props: defined(label), children } };
}

export interface ParsedLabels {
  labels: ParseZplResult[];
  /** 라벨 밖 명령어와 전체 라벨의 문제 */
  problems: ZplProblem[];
}

// ^XA~^XZ 밖에 명령어가 있으면 모든 라벨을 해석 실패로 반환
export function parseZplLabels(zpl: string, size: { width: number; height: number }): ParsedLabels {
  const { blocks, outside } = splitLabels(tokenize(zpl));
  if (blocks.length === 0)
    return {
      labels: [],
      problems: [...outside, { line: 1, command: '^XA', message: '^XA로 시작해야 합니다.' }],
    };
  const lastLine = zpl.split('\n').length;
  const parsed = blocks.map((block) => parseLabel(block, size, lastLine));
  const labels: ParseZplResult[] =
    outside.length === 0
      ? parsed
      : parsed.map((r) => ({ ok: false, problems: [...outside, ...(r.ok ? [] : r.problems)] }));
  const problems = [...outside, ...parsed.flatMap((r) => (r.ok ? [] : r.problems))];
  problems.sort((a, b) => a.line - b.line);
  return { labels, problems };
}

export function selectLabel({ labels, problems }: ParsedLabels, index: number): ParseZplResult {
  if (labels.length === 0) return { ok: false, problems };
  return (
    labels[index] ?? {
      ok: false,
      problems: [{ line: 1, command: '^XA', message: `${index + 1}번째 라벨이 없습니다.` }],
    }
  );
}

export function parseZpl(
  zpl: string,
  size: { width: number; height: number },
  index = 0
): ParseZplResult {
  return selectLabel(parseZplLabels(zpl, size), index);
}
