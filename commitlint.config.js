// scope 목록을 바꿀 때는 `.claude/skills/commit/SKILL.md`의 scope 표를 같은 커밋에서 고친다
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 72],
    'subject-case': [0],
    'scope-enum': [
      2,
      'always',
      [
        'zpl-core',
        'react-zpl',
        'zpl-viewer',
        'demo-web',
        'demo-electron',
        'docs',
        'tests',
        'ci',
        'release',
        'github',
        'scripts',
        'claude',
      ],
    ],
  },
};
