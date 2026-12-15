| Pass | Criterion | Count | Evidence |
| --- | --- | --- | --- |
| ☑ | 변증법 | 2차례 | 마지막에 꺾인 것은 제 주장: "complex가 문장을 일곱 곳에 뒀으니 문서를 더 만들지 않는다". main도 평가, 성능, Python, logic graph의 기준을 `docs/`의 문서로 두고 있어서, 같은 자리에 두는 것은 늘리는 게 아니라 같은 방식을 따르는 것임 |
| ☑ | 근거 | 사실 주장 4개 중 4개 | main의 `docs/README.md` 색인과 `docs/visualization/` 폴더, complex에서 읽은 세 문서의 줄 수 |
| ☑ | 지시 엄수 | 질문 1개, 답 1개, 시키지 않은 일 0건 | 맞는지와 둘 자리를 답했고 파일은 만들지 않음 |
| ☑ | 일반화 | 2곳 중 2곳 | "주제마다 폴더와 README, 색인에 한 줄"을 문서와 시각화 둘에 대어 봄 |
| ☑ | 일관성 | 색인 문서 1개, 새 웹 검색 0회, 새 근거 없이 뒤집은 결정 0건, 새 근거로 고친 결정 1건 | `docs/README.md` 색인을 다시 읽음. 문서를 만들지 말자던 제 입장을 고침 |

**네, 맞아요. `docs/`에 적어야 해요. 지난 답변에서 문장 하나로 끝내자고 한 것은 제가 잘못 줄인 거예요.**
**제안: `docs/documentation/README.md`와 `docs/visualization/README.md` 두 문서로 적고, 색인에 한 줄씩 더하기**

---

main은 이미 평가, 성능, Python, logic graph의 기준을 **`docs/` 아래 주제별 문서와 색인 한 줄**로 두고 있어요.  
좋은 문서와 좋은 시각화도 같은 자리에 같은 모양으로 두는 게 맞고, 그러면 `CLAUDE.md`는 늘지 않아요.  
둘로 나누는 이유는 읽을 때가 달라서예요: 하나는 글을 쓸 때, 하나는 그림이나 화면을 만들 때 읽어요.

```
docs/
├─ documentation/
│  └─ README.md        좋은 문서의 기준
└─ visualization/
   ├─ README.md        좋은 시각화의 기준
   └─ logic-graph/     지금 있는 것
```

&nbsp;

`docs/visualization/`에는 지금 `logic-graph/`만 있어서, README를 더하면 **"맨 위 README와 항목마다 폴더"**가 돼요.  
담을 내용은 처음에 짚으신 문제 넷, complex의 세 문서에 있던 기준, 오늘 그림을 만들며 정한 것이에요.

---

```
     AI 프로젝트 개발 문화 논의
  ■  ├─ 현황과 관례 조사
     ├─ 문서 구조
  ■  │  ├─ docs/logics 규격
  ■  │  ├─ docs 의 나머지 자리
  □  │  ├─ 그리는 코드를 dotclaude 로 옮기기
  □  │  └─ logic-graph 가이드의 처리 방식 규칙 고치기
➤ ⊡  ├─ 좋은 문서와 시각화의 기준 (main)
     ├─ 작업 순서
  □  │  └─ 브랜치 없이 시작할 때의 브랜치 제안
  □  ├─ 규칙을 둘 곳
  ◧  └─ 답변 템플릿의 QC 표 지우기
```
