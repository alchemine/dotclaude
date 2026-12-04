# dotclaude

Claude Code의 전역 설정(`~/.claude`)을 보관하는 저장소입니다.

전역 지침은 `CLAUDE.md` 에, 작업 전에 찾아 읽는 참조 문서는 `docs/` 에, hook은 `hooks/` 에, skill은 `skills/` 에, command는 `commands/` 에 둡니다.

## 구성

| 경로 | 내용 |
|---|---|
| `.gitignore` | 추적할 파일만 허용하는 목록 |
| `CLAUDE.md` | 모든 프로젝트에 적용하는 지침 |
| `docs/visualization/logic_graph.md` | 로직 시각화 화면을 만드는 기준 |
| `docs/visualization/images/` | 기준 화면의 외형을 보이는 이미지 |
| `commands/merge-dotclaude.md` | 바뀐 설정을 브랜치, PR, squash 머지로 원격 main 에 합치는 command |
| `commands/task.md` | 작업 하나를 이슈 문서, 재현 테스트, 구현, 검수, PR, merge 순서로 현재 리포에서 진행하는 command |
| `commands/task-worktree.md` | `/task` 와 같은 순서로 worktree 안에서 진행하는 command |
| `hooks/git-branch.sh` | 메시지마다 현재 브랜치 이름을 맥락에 넣는 hook |
| `hooks/bash-background.mjs` | 백그라운드가 아닌 Bash 호출을 막는 hook |
| `skills/logic-graph/SKILL.md` | logic graph를 만들 때 `docs/visualization/logic_graph.md` 를 읽게 하는 skill |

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
      { "hooks": [{ "type": "command", "command": "bash ~/.claude/hooks/git-branch.sh" }] }
    ],
    "PreToolUse": [
      { "matcher": "Bash", "hooks": [{ "type": "command", "command": "node ~/.claude/hooks/bash-background.mjs" }] }
    ]
  }
}
```
