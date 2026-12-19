import AlertTriangleIcon from './alert-triangle.svg?react';
import type { ZplProblem } from '../../model/parse-zpl';

interface ProblemPanelProps {
  problems: ZplProblem[];
  warnings: ZplProblem[];
}

// 같은 줄, 명령, 메시지가 반복되면 순번을 붙여 key 중복 방지
function withKeys(problems: ZplProblem[]) {
  const counts = new Map<string, number>();
  return problems.map((problem) => {
    const base = `${problem.line}:${problem.command}:${problem.message}`;
    const count = (counts.get(base) ?? 0) + 1;
    counts.set(base, count);
    return { ...problem, key: `${base}:${count}` };
  });
}

export function ProblemPanel({ problems, warnings }: ProblemPanelProps) {
  const groups = [
    { title: '해석 문제', rows: problems, iconClass: 'text-red-500' },
    { title: 'Labelary 경고', rows: warnings, iconClass: 'text-amber-400' },
  ].filter((group) => group.rows.length > 0);
  if (groups.length === 0) return null;

  return (
    <div className="max-h-44 shrink-0 overflow-y-auto border-t border-gray-700 bg-gray-850 py-1.5">
      {groups.map((group) => (
        <div key={group.title}>
          <p aria-hidden className="px-4 pt-1.5 pb-0.5 font-mono text-xs text-gray-500">
            {group.title} {group.rows.length}
          </p>
          <ul aria-label={group.title}>
            {withKeys(group.rows).map((problem) => (
              <li
                key={problem.key}
                className="flex items-start gap-2.5 px-4 py-1.5 hover:bg-white/4"
              >
                <span className="flex h-5 shrink-0 items-center">
                  <AlertTriangleIcon aria-hidden className={group.iconClass} />
                </span>
                <span className="shrink-0 pt-0.5 font-mono text-xs text-gray-400">
                  {problem.line}행 {problem.command}
                </span>
                <span className="min-w-0 pt-0.5 font-mono text-xs wrap-break-word text-gray-400">
                  {problem.message}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
