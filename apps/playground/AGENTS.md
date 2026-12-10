## 아키텍처

[Feature-Sliced Design](https://feature-sliced.design/) v2.1 규칙을 따른다. 세부 규칙은 LLM용 문서 참고: https://feature-sliced.design/llms.txt

```
src/
├── app/
│   ├── entrypoint/   main.tsx
│   └── styles/       index.css
├── pages/
│   └── playground/   ui/, model/, api/, lib/, config/, index.ts
└── shared/           ui/, lib/, assets/ (하위 폴더마다 index.ts)
```

허용 대상에 없는 층은 import 금지.

| 층        | 기준                                                     | import 허용 대상              |
| --------- | -------------------------------------------------------- | ----------------------------- |
| `app/`    | 진입점, 전역 스타일, provider 등 앱 전체 설정인가        | `pages/`, `shared/`           |
| `pages/`  | 화면 하나의 UI와 로직인가                                | `shared/`                     |
| `shared/` | ZPL, Labelary, 라벨 크기에 의존하지 않는 코드와 자원인가 | `shared/` 안의 다른 하위 폴더 |

## 규칙

- 층 추가나 순서 변경 시 이 문서와 `.oxlintrc.json`을 같은 커밋에서 수정
