## 아키텍처

Feature-Sliced Design의 층 이름을 사용한다.

```
src/
├── app/           App.tsx, main.tsx, index.css
├── widgets/       Header, EditorToolbar, ZplInput, ZplPreview, PreviewToolbar, MediaSettings, ProblemPanel
├── features/      zpl-preview
├── entities/      label
└── shared/        ui/, lib/, assets/
```

허용 대상에 없는 폴더와 패키지는 import 금지.

| 층          | 기준                                                                       | import 허용 대상                                |
| ----------- | -------------------------------------------------------------------------- | ----------------------------------------------- |
| `app/`      | 화면 전체를 조립하고 상태를 관리하는가                                     | `widgets/`, `features/`, `entities/`, `shared/` |
| `widgets/`  | 화면의 한 영역을 렌더링하고 ZPL, Labelary, 라벨 크기에 의존하는가          | `features/`, `entities/`, `shared/`             |
| `features/` | 사용자 동작 하나의 상태와 요청을 React 상태로 관리하는가                   | `entities/`, `shared/`                          |
| `entities/` | React 상태 없이 ZPL, Labelary, 라벨 설정의 데이터 형식과 요청을 정의하는가 | `shared/`                                       |
| `shared/`   | ZPL, Labelary, 라벨 크기에 의존하지 않는 코드와 자원인가                   | `shared/` 안의 다른 폴더                        |

## 규칙

- 같은 층의 두 폴더가 사용하게 된 코드는 아래 층으로 이동
- `shared/ui/`의 컴포넌트가 ZPL, Labelary, 라벨 크기에 의존하게 되면 `widgets/`로 이동
- 층 추가나 순서 변경 시 이 문서와 `.oxlintrc.json`을 같은 커밋에서 수정
