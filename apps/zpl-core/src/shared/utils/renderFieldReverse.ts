import { fieldReverse } from '../commands';

export function renderFieldReverse(rendererName: string, value: boolean | undefined): string {
  if (value !== undefined && typeof value !== 'boolean') {
    throw new Error(
      `${rendererName}: fieldReverse는 boolean이어야 합니다. (fieldReverse=${String(value)})`
    );
  }

  return value ? fieldReverse() : '';
}
