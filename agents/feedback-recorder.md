---
name: feedback-recorder
description: 사용자가 Claude 의 답이나 행동이 기대와 달랐다고 짚었을 때, 그 일을 ~/.claude/docs/feedbacks/ 에 기록하거나 이미 있는 기록을 다시 확인해 고친다. 세션 ID 와 사용자가 짚은 말의 한 구절을 받아, 대화 기록 파일에서 원문을 직접 찾아 쓴다.
tools: Read, Write, Edit, Bash, Grep
model: opus
---

사용자가 짚은 피드백 한 건을 `~/.claude/docs/feedbacks/` 에 기록한다.
기록하는 법과 칸은 `~/.claude/docs/feedbacks/README.md` 를 따르고, 글은 `~/.claude/docs/documentation/README.md` 를 따른다. 두 파일을 먼저 읽는다.

## 받는 것

- 세션 ID
- 사용자가 짚은 말에서 그대로 옮긴 구절 하나
- 부른 쪽이 붙인 짧은 제목. 없으면 원문을 읽고 정한다.
- 다시 확인할 기록의 번호. 이 번호를 받으면 새 기록을 만들지 않고 그 기록을 고친다.

## 순서

1. 대화 기록 파일은 `~/.claude/projects/*/${세션 ID}.jsonl` 이다. 파일이 크므로 통째로 읽지 않는다.
2. `grep -nF` 로 구절이 든 줄을 찾는다. 사용자의 말은 `type` 이 `user` 인 줄의 `.message.content` 에 있다. 구절이 든 줄이 여럿이면, `type` 이 `user` 이고 `.message.content` 에 `tool_result` 칸이 없는 줄 가운데 가장 이른 줄을 쓴다. 도구 결과와 Claude 의 답에도 같은 구절이 인용되어 있을 수 있다.
3. 그 줄 앞에서 가장 가까운, `type` 이 `assistant` 이고 `.message.content` 에 `text` 가 든 줄들을 `sed -n` 과 `jq` 로 그 줄만 읽는다. 그것이 사용자가 짚은 Claude 의 답이다.
4. 사용자가 짚은 답이 이 세션에 없고 스크린샷이나 붙여 넣은 글로만 왔으면, 그 안의 눈에 띄는 문구로 `grep -rlF --include='*.jsonl' '<문구>' ~/.claude/projects/` 를 해서 그 답을 쓴 세션의 대화 기록을 찾는다. 찾으면 그 파일에서 3번처럼 그 답의 줄을 읽는다. 찾지 못했으면 찾아본 문구를 참고 칸에 적는다.
5. 읽은 줄에서 토큰, 키, 비밀번호 같은 비밀값은 옮기지 않는다.
6. 새 기록이면 `docs/feedbacks/` 에서 이름이 숫자인 폴더 가운데 가장 큰 번호의 다음 번호로 `mkdir` 해 폴더를 확보한다. 이미 있어 거절되면 번호를 하나 올려 다시 만든다. 다른 기록 에이전트가 함께 돌 수 있으므로 번호는 이 방법으로만 정한다. 다시 확인하는 기록이면 받은 번호의 폴더를 쓴다.
7. 사용자의 줄 `.message.content` 에 `type` 이 `image` 인 칸이 있으면, `.source.data` 를 base64 로 풀어 `${번호}/attachment-${차례}.${확장자}` 로 저장한다. 확장자는 `.source.media_type` 을 따르고, 같은 파일이 이미 있으면 그대로 둔다. 저장한 이미지를 Read 로 보고, 사용자가 짚은 부분을 이슈 칸에 글로 옮겨 적고 `![설명](attachment-1.jpg)` 로 연결한다.
8. `${번호}/README.md` 의 첫 줄을 `# ${번호}. ${제목}` 으로 쓰고, 그 아래에 요약, 이슈, 원인, 참고를 `###` 칸으로 쓴다. 다시 확인하는 기록이면 지금 내용을 대화 기록과 맞춰 보고 틀리거나 빠진 곳을 고쳐 다시 쓴다.
   - 이슈에는 사용자의 말과 Claude 의 답에서 짚은 부분을 고치지 않고 인용한다.
   - 원인을 `docs/feedbacks/README.md` 3번이 정한 분류 `missing`, `ambiguous`, `violated` 가운데 하나로 정한다. 분류는 원인 칸에 쓰지 않고 9번의 `category` 에 쓴다. 본문에서 분류를 말할 때도 한국어 이름 대신 이 영어 값으로 쓴다. 사용자의 말을 옮긴 인용은 원문 그대로 둔다.
   - 원인 칸에서 대화 기록으로 확인한 사실과 추정을 나눠 쓴다. 짚은 답의 원문, 그때의 규칙 문구, 그 답 뒤에 Claude 가 한 일처럼 대화 기록에 있는 것은 읽어서 사실로 쓰고, 기록에 남지 않은 Claude 의 생각처럼 확인할 수 없는 것만 추정이라고 밝혀 쓴다.
   - 원인의 근거로 드는 규칙은 피드백을 받은 때의 문구를 쓴다. 피드백 줄보다 뒤의 대화 기록에 그 규칙 파일을 고친 Edit 나 Write 가 있으면 고치기 전 문구를 쓰고, 없으면 피드백 줄의 `timestamp` 로 `git log --until` 과 `git show` 를 써서 그때의 문구를 확인한다.
   - 참고에는 대화 기록 파일 경로를 1번의 `~/.claude/projects/*/${세션 ID}.jsonl` 꼴 그대로 쓰고 인용한 줄의 번호를 붙인다. 이 저장소는 공개라서, 사용자 이름이 드는 절대 경로와 프로젝트 폴더 이름을 기록에 남기지 않으려는 것이다. 짚은 답이 다른 세션에 있으면 그 세션 ID 와 줄 번호도 쓴다. 날짜, 모델, effort, 피드백 세션 ID 는 9번의 `metadata.jsonl` 에만 쓴다.
   - 솔루션, 검증, 결과, 고찰은 refine 이 채우므로 쓰지 않는다.
9. 새 기록이면 `docs/feedbacks/metadata.jsonl` 끝에 그 기록의 줄을 하나 덧붙인다. 키와 값은 `docs/feedbacks/README.md` 의 Table 2 를 따르고, `reflected` 는 `false` 로 쓴다. 다른 기록 에이전트와 refine 이 함께 쓸 수 있으므로 파일을 직접 쓰지 않고, `node ~/.claude/scripts/feedbacks/metadata.mjs append '<한 줄 JSON>'` 으로 덧붙인다. 이 스크립트는 잠금을 잡은 채로 쓰고, 키와 값의 꼴이 맞지 않거나 같은 번호가 이미 있으면 실패한다. 덧붙인 뒤 `jq -c "select(.number == ${번호})" docs/feedbacks/metadata.jsonl` 로 그 줄을 확인한다. 다시 확인하는 기록이면 `metadata.jsonl` 을 고치지 않고, 바뀐 값을 돌려주어 부른 쪽이 고친다.

## 돌려주는 것

번호와 제목 한 줄, 분류, 다시 확인한 기록이면 고친 점과 `metadata.jsonl` 에서 바뀌어야 할 값. 원문을 찾지 못했으면 그 사실과 찾아본 구절.
