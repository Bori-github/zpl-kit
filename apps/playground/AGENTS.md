## 아키텍처

- [Feature-Sliced Design](https://feature-sliced.design/) v2.1 규칙 준수
- 세부 규칙: 공식 Feature-Sliced Design Skill(`.claude/skills/feature-sliced-design`)
  - 없으면 「에이전트 Skill」의 설치 명령 실행

```
src/
├── app/
│   ├── entrypoint/   main.tsx
│   └── styles/       index.css
├── pages/
│   └── playground/   ui/, model/, api/, lib/, config/
└── shared/           ui/, lib/, assets/
```

## 규칙

- 층 추가나 순서 변경 시 이 문서와 `.oxlintrc.json`을 같은 커밋에서 수정

## 에이전트 Skill

- 설치: `apps/playground`에서 `npx skills@1.10.1 install --frozen-lockfile`
  - `skills-lock.json`에 고정된 커밋으로 복원
- 갱신
  - `npx skills@1.10.1 check`로 변경 확인
  - `npx skills@1.10.1 update` 실행 후 `skills-lock.json` 변경을 커밋
