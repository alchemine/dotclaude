---
description: /task 와 같은 순서로 진행하되, 개발 브랜치를 worktree 로 만들어 그 안에서 작업한다
argument-hint: "[작업 내용, Jira 키, GitHub 이슈 번호 중 하나]"
---

`~/.claude/commands/task.md` 를 읽고 그 절차대로 `$ARGUMENTS` 의 작업을 진행한다. 아래만 다르다.

## 1. 시작 전 확인

- `git status` 로 커밋되지 않은 변경을 보는 확인은 하지 않는다. worktree 는 원래 리포의 변경을 가져가지 않는다.

## 2. worktree 만들기

- 만들기 전에 원래 리포의 `.claude/settings.local.json` 의 `env` 에 `CLAUDE_CODE_ENABLE_TASKS: "1"` 과 `CLAUDE_CODE_TASK_LIST_ID` 가 있는지 본다. ID 는 원래 리포의 절대 경로에서 `/` 와 `.` 를 `-` 로 바꾼 값이다. 예: `-Users-admin-workspace-repo-invest-copilot`.
- 없으면 넣고, `git check-ignore` 로 git 이 이 파일을 무시하는지 본다. 무시하지 않으면 `.git/info/exclude` 에 넣는다. 그다음 세션을 다시 시작해 달라고 알리고 멈춘다. 설정은 세션이 시작할 때 읽히기 때문이다.
- `task.md` 3단계의 개발 브랜치를 `git worktree add` 로 만든다.
- 경로는 `${workspaceRoot}/.claude/worktrees/${repoName}/${branchName}` 이다.
  - `${workspaceRoot}`: Claude Code 를 시작한 폴더.
  - `${repoName}`: 원래 리포 폴더의 이름.
- `${workspaceRoot}` 가 git 리포이면 `.git/info/exclude` 에 `.claude/` 를 넣는다.
- 이후 작업은 worktree 안에서 하고, 파일 경로는 worktree 의 절대 경로로 쓴다.

## 3. worktree 안에서 작업하기

- `.venv` 는 새로 만들지 않고 원래 리포의 것을 쓴다. 브랜치에서 의존성 파일을 바꾸면 worktree 에 `.venv` 를 따로 만든다.
- git 이 추적하지 않는 원래 리포의 파일(e.g. `docs/`)도 함께 읽는다.
- git 이 추적하지 않는 경로에 만드는 파일(e.g. `docs/plans/issues/` 의 이슈 문서, `docs/experiments/*/data/` 의 실험 파일, 실행 로그)은 처음부터 원래 리포에 만든다.

## 4. 정리

`task.md` 10단계의 마지막 항목(main 체크아웃과 개발 브랜치 삭제) 대신 아래를 한다.

- `git status --ignored` 로 worktree 에 남은, git 이 추적하지 않는 파일을 찾아 원래 리포로 옮긴다. `.venv` 와 캐시(`__pycache__`, `.pytest_cache` 등)는 옮기지 않는다.
- `git worktree remove` 로 worktree 를 지운 뒤, 개발 브랜치를 로컬과 원격에서 지운다. merge 브랜치가 있으면 함께 지운다.
