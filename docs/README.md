# docs 색인

`~/.claude/docs/` 의 문서마다 무엇을 다루고 언제 읽는지 한 줄로 적는다.
문서를 더하거나, 빼거나, 옮기거나, 다루는 내용을 바꾸면 같은 작업 안에서 이 색인도 고친다.
폴더마다 거의 바뀌지 않는 지시는 `README.md` 에 둔다. 항목마다 한 줄씩 쌓이고 그 값으로 골라 읽을 데이터는 같은 폴더의 `metadata.jsonl` 에 두고, 키의 뜻은 `README.md` 에 적는다. e.g. `feedbacks/`

| 문서 | 다루는 것 | 읽을 때 |
|---|---|---|
| `~/.claude/docs/documentation/` | 프로젝트의 문서를 두는 자리와, 글에 무엇을 어떻게 쓰는지 | 프로젝트에 문서를 둘 때, 문서 파일, PR 과 이슈의 본문, 화면의 글, 주석을 쓰거나 고칠 때, 규칙과 스킬, 명령, 에이전트 정의를 쓰거나 고칠 때 |
| `~/.claude/docs/evaluation/` | LLM 에게 점수나 승패를 판정시킬 때의 기준표와 편향 거르기 | LLM 에게 결과물을 채점시키거나 둘 중 나은 쪽을 고르게 할 때 |
| `~/.claude/docs/feedbacks/` | 사용자가 Claude 의 답이나 행동이 기대와 달랐다고 짚은 일마다의 기록 | 사용자가 답이나 행동을 문제로 짚었을 때, 쌓인 기록으로 규칙을 고칠 때 |
| `~/.claude/docs/logics/` | 프로젝트의 지금 로직을 두는 `docs/logics/` 의 파일과 쓰는 법 | 프로젝트의 `docs/logics/` 를 만들거나 고칠 때, 프로젝트의 동작을 물었을 때 |
| `~/.claude/docs/plans/` | dotclaude 를 바꾼 작업마다의 이슈 문서 | dotclaude 의 규칙이나 스크립트가 왜 지금처럼 바뀌었는지 찾을 때 |
| `~/.claude/docs/profile/` | 성능 문제의 측정, 진단 코드 설계, 수정 검증 | 느려짐, 메모리 증가, 간헐적 멈춤을 진단하거나 고칠 때 |
| `~/.claude/docs/prompts/` | 프롬프트를 쓸 때 참고하는 예시 원문과 그 색인 | 프롬프트를 쓰거나 생성할 때 |
| `~/.claude/docs/python/` | ruff 포맷과 lint, VS Code 설정, CI 검사 | Python 프로젝트의 포맷, lint, 에디터 설정, CI 검사를 만들거나 고칠 때 |
| `~/.claude/docs/visualization/` | 그림, 차트, 화면이 갖출 것과 만든 뒤의 확인 | 그림, 차트, 화면을 만들거나 고칠 때, 터미널이나 답변에 글자로 그리는 표시를 정할 때 |
| `~/.claude/docs/visualization/logic-graph/` | 로직을 그래프와 실제 실행 값으로 보여 주는 화면의 규칙, 작업 순서, 기준 이미지 | logic graph 화면을 만들거나 고칠 때 |
