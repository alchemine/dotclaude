---
description: ~/.claude 의 바뀐 설정을 브랜치, PR, squash 머지로 원격 main 에 합치고 로컬 main 을 맞춘다
argument-hint: "[브랜치 주제, 생략하면 바뀐 내용으로 정함]"
---

`~/.claude` 저장소의 로컬 변경을 원격 main 에 합친다. 모든 git, gh 명령은 `~/.claude` 에서 실행한다.

## 1. 변경 확인

- `git status --short` 와 `git diff` 로 바뀐 파일과 내용을 읽는다.
- 바뀐 것이 없으면 그렇게 알리고 끝낸다.
- 비밀값(토큰, 키, 비밀번호)이 diff 에 있으면 멈추고 알린다.
- 지금 브랜치가 main 이 아니면 멈추고 알린다.

## 2. 브랜치와 커밋

- 브랜치 이름은 `chore/<git config user.name>/<주제>-<YYYYMMDD>` 이다. 날짜는 Asia/Seoul 기준이다.
- 주제는 `$ARGUMENTS` 가 있으면 그것을, 없으면 바뀐 내용을 kebab-case 영어 몇 단어로 쓴다.
- 같은 이름의 브랜치가 로컬이나 원격에 있으면 끝에 `-2`, `-3` 을 붙인다.
- 새 브랜치로 옮긴 뒤 `git add -A` 로 담고 커밋한다. `.gitignore` 가 추적할 경로만 허용하므로 그 밖의 파일은 담기지 않는다.
- 커밋 메시지는 영어로, 첫 줄은 무엇을 했는지 한 줄, 본문은 바뀐 점을 `- ` 목록으로 쓴다. 끝에는 이 세션이 알려 준 Co-Authored-By 줄을 붙인다.

## 3. 원격 main 받아 합치기

- `git fetch origin` 뒤 `git rebase origin/main` 으로 원격 main 위에 커밋을 올린다.
- 충돌이 나면 `git rebase --abort` 로 되돌리고, 충돌한 파일을 알리고 멈춘다. 충돌을 스스로 풀지 않는다.

## 4. PR 과 머지

- `git push -u origin <브랜치>` 로 올린다.
- `gh pr create --base main` 으로 PR 을 연다. 제목은 커밋 첫 줄, 본문은 커밋 본문의 목록이고, 끝에 이 세션이 알려 준 PR 서명 줄을 붙인다.
- `gh pr merge --squash --delete-branch` 로 머지하고 원격 브랜치를 지운다.
- 머지가 거절되면 이유를 알리고 멈춘다.

## 5. 확인

- `gh pr merge --delete-branch` 가 main 으로 옮기고, 원격 main 을 받고, 로컬과 원격 작업 브랜치를 지운다. 여기서는 그 결과만 확인한다.
- `git fetch --prune origin` 뒤 `git status --short --branch` 가 `## main...origin/main` 한 줄만 보이고, `git branch -a` 에 작업 브랜치가 없는지 본다.
- 다르면 무엇이 다른지 알리고 멈춘다.
- PR 번호와 링크를 알린다.
