# dotclaude

Claude Code의 전역 설정(`~/.claude`)을 보관하는 저장소입니다.

전역 지침은 `CLAUDE.md` 에, 작업 전에 찾아 읽는 참조 문서는 `docs/` 에, hook은 `hooks/` 에, skill은 `skills/` 에, command는 `commands/` 에, 프로젝트에서 불러 쓰는 스크립트는 `scripts/` 에, 이 저장소의 테스트는 `tests/` 에 둡니다.

## 구성

| 경로 | 내용 |
|---|---|
| `.gitignore` | 추적할 파일만 허용하는 목록 |
| `CLAUDE.md` | 모든 프로젝트에 적용하는 지침 |
| `docs/README.md` | `docs/` 의 문서마다 무엇을 다루고 언제 읽는지 적은 색인. `CLAUDE.md` 가 불러와 매 세션에 실림 |
| `docs/documentation/README.md` | 프로젝트의 문서를 두는 자리와 글을 쓸 때의 기준 |
| `docs/evaluation/README.md` | LLM 에게 점수나 승패를 판정시킬 때의 기준 |
| `docs/logics/README.md` | 프로젝트의 `docs/logics/` 를 쓰는 기준 |
| `docs/profile/README.md` | 성능 문제를 진단하고 고칠 때의 기준 |
| `docs/python/README.md` | Python 프로젝트의 포맷, lint, 에디터 설정, CI 검사 기준 |
| `docs/visualization/README.md` | 그림, 차트, 화면을 만들 때의 기준 |
| `docs/visualization/logic-graph/README.md` | 로직 시각화 화면을 만드는 기준 |
| `docs/visualization/logic-graph/images/` | 기준 화면의 외형을 보이는 이미지 |
| `commands/easy.md` | 뒤에 붙인 말을 그 턴만 sonnet high 로 답하게 하는 command |
| `commands/normal.md` | 뒤에 붙인 말을 그 턴만 opus high 로 답하게 하는 command |
| `commands/hard.md` | 뒤에 붙인 말을 그 턴만 fable high 로 답하게 하는 command |
| `commands/merge-dotclaude.md` | 바뀐 설정을 브랜치, PR, squash 머지로 원격 main 에 합치는 command |
| `commands/refine.md` | 쌓인 피드백 기록으로 규칙을 고치는 명령. `skills/refine/SKILL.md` 의 절차를 따른다 |
| `commands/summarize.md` | 프로젝트나 그 안의 한 주제를 처음 보는 사람도 이해하는 요약 문서로 만드는 command |
| `commands/task.md` | 작업 하나를 이슈 문서, 재현 테스트, 로직 문서, 구현, 검수, PR, merge 순서로 현재 리포에서 진행하는 command |
| `commands/task-worktree.md` | `/task` 와 같은 순서로 worktree 안에서 진행하는 command |
| `agents/feedback-recorder.md` | 사용자가 짚은 피드백 한 건을 대화 기록에서 원문을 찾아 `docs/feedbacks/` 에 기록하는 에이전트 |
| `hooks/git-branch.sh` | 메시지마다 현재 브랜치 이름을 맥락에 넣는 hook |
| `hooks/session-id.sh` | 메시지마다 이 세션의 ID 를 맥락에 넣는 hook. 토픽 파일의 `sessions` 에 이 ID 를 적음 |
| `hooks/bash-background.mjs` | 백그라운드가 아닌 Bash 호출을 막는 hook |
| `hooks/notify.sh` | 턴이 끝나면 세션 타이틀을 제목에 넣어 macOS 알림을 띄우는 hook |
| `hooks/message-display.mjs` | 답변을 화면에 보이기 전에 아래 화면용 변환을 차례로 적용하는 hook. `MessageDisplay` 에는 이 hook 하나만 등록함 |
| `hooks/hide-verification-table.mjs` | 답변의 첫 `---` 줄보다 앞에 있는 검증 표를 화면에서만 지우는 변환 |
| `hooks/move-punctuation-out-of-emphasis.mjs` | 문장부호 바로 뒤에서 닫혀 풀린 볼드와 이탤릭을, 문장부호를 별표 밖으로 옮겨 화면에서만 강조로 보이게 하는 변환 |
| `hooks/append-topic-tree.mjs` | `### 합` 줄이 있는 답변 끝에, 그 세션이 든 토픽의 작업트리를 화면에서만 붙이는 변환 |
| `scripts/topics/render.mjs` | 토픽 파일 `~/.claude/topics/${토픽 ID}/metadata.json` 을 읽어 작업트리 글을 그리는 스크립트 |
| `scripts/topics/update.mjs` | 토픽 파일을 같은 폴더의 `lock` 을 잡은 채로 만들거나 고쳐 써서, 여러 세션이 함께 고쳐도 덮어쓰지 않게 하는 스크립트. 쓰기 전에 키와 값이 `topics` skill 이 정한 꼴인지 검사하고, 틀리면 쓰지 않음 |
| `scripts/lib/lock.mjs` | 여러 세션이 함께 고치는 파일을 `lock` 파일로 잠근 채 고치고, 임시 파일과 rename 으로 바꿔 넣는 모듈 |
| `scripts/feedbacks/metadata.mjs` | `docs/feedbacks/metadata.jsonl` 에 기록의 줄을 잠근 채로 덧붙이거나 고치는 스크립트 |
| `scripts/hooks/check-registration.mjs` | `hooks/` 의 파일 가운데 `settings.json` 에서 닿지 않아 돌지 않는 파일을 알려 주는 스크립트 |
| `skills/handoff/SKILL.md` | 다음 세션이 먼저 읽을 인계 문서를 현재 리포의 `docs/etc/handoff/` 에 쓰는 skill |
| `skills/logic-graph/SKILL.md` | logic graph를 만들 때 `docs/visualization/logic-graph/README.md` 를 읽게 하는 skill |
| `skills/refine/SKILL.md` | 피드백 기록에서 근본 원인을 찾아 묶고, 고칠 안을 세워 고친 뒤, 기록 사례, 일반화 사례, 되돌림 사례로 검증하는 절차 |
| `skills/topics/SKILL.md` | 작업트리의 원본인 토픽 파일을 만들고 고치는 순서와, 화면에 붙은 작업트리를 읽는 법을 정한 skill |
| `scripts/logics/visualization.py` | 프로젝트의 `docs/logics/logics.json` 을 읽어 `logics.png` 를 그리는 스크립트 |
| `scripts/logics/page.html` | 위 스크립트가 찍는 페이지. 칸의 자리와 선의 길을 정해 그림을 그림 |
| `tests/issues/` | 이슈마다 둔 재현 테스트. `node --test tests/issues/*/test_*.mjs` 로 실행함 |
| `tests/feedbacks/` | 피드백 기록을 반영하며 고친 스크립트와 hook 의 테스트. 폴더 이름은 묶음의 가장 작은 기록 번호다 |

## 설치

`~/.claude`를 이 리포로 씁니다. `.gitignore`가 허용 목록 방식이라 `settings.json`, `projects/` 등 컴퓨터별 파일은 추적하지 않습니다.

```bash
cd ~/.claude
git init -b main
git remote add origin git@github.com:alchemine/dotclaude.git
git fetch origin
git reset origin/main          # 작업 트리는 그대로 두고 이력만 받음
git branch -u origin/main
git status                     # 리포와 다른 파일 확인
git checkout -- .              # 리포 내용으로 맞출 때만 실행
```

hook은 `settings.json`에 등록해야 동작합니다. `settings.json`은 추적하지 않으므로 아래 내용을 직접 넣습니다.

```json
{
  "hooks": {
    "UserPromptSubmit": [
      { "hooks": [
        { "type": "command", "command": "bash ~/.claude/hooks/git-branch.sh" },
        { "type": "command", "command": "bash ~/.claude/hooks/session-id.sh" }
      ] }
    ],
    "PreToolUse": [
      { "matcher": "Bash", "hooks": [{ "type": "command", "command": "node ~/.claude/hooks/bash-background.mjs" }] }
    ],
    "Stop": [
      { "hooks": [{ "type": "command", "command": "NOTIFY_SKIP_IF_PENDING=1 bash ~/.claude/hooks/notify.sh \"작업 완료\"" }] }
    ],
    "MessageDisplay": [
      { "hooks": [{ "type": "command", "command": "node ~/.claude/hooks/message-display.mjs" }] }
    ]
  }
}
```

넣은 뒤와 리포의 업데이트를 받은 뒤에는 아래 명령으로 등록에서 빠진 hook 파일이 없는지 확인합니다. 리포에 hook 파일이 더해져도 `settings.json` 은 따라 바뀌지 않기 때문입니다. 빠진 파일이 없으면 아무것도 출력하지 않고, 있으면 그 파일 이름을 출력합니다.

```bash
node ~/.claude/scripts/hooks/check-registration.mjs
```

### 완료 알림 (`hooks/notify.sh`)

턴이 끝나면 macOS 알림을 띄우고, 알림을 누르면 그 세션의 VS Code 창으로 갑니다.
`NOTIFY_SKIP_IF_PENDING=1`이면 백그라운드 작업이 남아 있을 때는 알리지 않습니다.
지금 보고 있는 VS Code 창이 그 세션의 폴더면 알리지 않습니다.

1. `terminal-notifier`를 설치합니다. 없으면 기본 알림(`osascript`)으로 뜨는데, 이 알림을 누르면 VS Code 대신 스크립트 편집기가 열립니다.

   ```bash
   brew install terminal-notifier
   ```

2. 알림 권한을 켭니다. 처음 설치하면 권한이 꺼진 채로 기록되어 알림이 뜨지 않습니다.
   1. `terminal-notifier -message test`를 한 번 실행합니다.
   2. 시스템 설정 > 알림 > 응용 프로그램 알림 목록에서 `terminal-notifier`를 열고 "알림 허용"을 켭니다.
   3. 목록에 없으면 `tccutil reset UserNotification fr.julienxx.oss.terminal-notifier`를 실행한 뒤 1번부터 다시 합니다.

3. 알림 아이콘을 VS Code로 바꾸려면 VS Code 아이콘을 단 사본을 만듭니다. 이 단계는 하지 않아도 됩니다. `notify.sh`는 사본이 있으면 사본을 씁니다.

   ```bash
   DST=~/Applications/claude-notifier.app
   mkdir -p ~/Applications && cp -R /opt/homebrew/opt/terminal-notifier/terminal-notifier.app "$DST"
   cp "/Applications/Visual Studio Code.app/Contents/Resources/Code.icns" "$DST/Contents/Resources/Terminal.icns"
   /usr/libexec/PlistBuddy -c 'Set :CFBundleIdentifier fr.julienxx.oss.terminal-notifier.vscode' "$DST/Contents/Info.plist"
   codesign --force --deep -s - "$DST"
   "$DST/Contents/MacOS/terminal-notifier" -message test
   ```

   사본은 별도 앱이라 2번의 알림 권한을 사본(`claude-notifier`)에도 한 번 켜야 합니다.

4. 다른 앱 창을 띄워 둔 상태에서 아래를 실행해, 알림이 뜨고 누르면 VS Code 창이 열리는지 확인합니다.

   ```bash
   echo "{\"cwd\":\"$PWD\"}" | bash ~/.claude/hooks/notify.sh "테스트"
   ```
