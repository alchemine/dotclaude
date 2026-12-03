# dotclaude

Claude Code의 전역 설정(`~/.claude`)을 보관하는 저장소입니다.

지금은 Claude Code 기본 세팅 그대로이며, 커스텀 지침, command, hook이 없습니다.

## 구성

| 경로 | 내용 |
|---|---|
| `.gitignore` | 추적할 파일만 허용하는 목록 |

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
