import AlertTriangleIcon from './alert-triangle.svg?react';
import type { ZplWarning } from '../../model/types';

interface ProblemPanelProps {
  warnings: ZplWarning[];
}

export function ProblemPanel({ warnings }: ProblemPanelProps) {
  if (warnings.length === 0) return null;

  return (
    <div className="shrink-0 border-t border-gray-700 bg-gray-850">
      <ul aria-label="문제" className="max-h-44 overflow-y-auto py-1.5">
        {warnings.map((warning) => (
          <li
            key={`${warning.byteOffset}:${warning.message}`}
            className="flex items-start gap-2.5 px-4 py-1.5 hover:bg-white/4"
          >
            <span className="flex h-5 shrink-0 items-center">
              <AlertTriangleIcon aria-hidden className="text-amber-400" />
            </span>
            <span className="shrink-0 pt-0.5 font-mono text-xs text-gray-400">
              {warning.line}행 {warning.command}
            </span>
            <span className="min-w-0 pt-0.5 font-mono text-xs break-words text-gray-400">
              {warning.message}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
