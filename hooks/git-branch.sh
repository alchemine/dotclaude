#!/bin/bash
# UserPromptSubmit 훅: Claude Code를 실행한 폴더의 현재 git 브랜치 이름을 맥락에 넣는다.
# git 저장소가 아니거나 브랜치 이름이 없으면 아무것도 출력하지 않는다.

dir=$(jq -r '.cwd // empty' 2>/dev/null)
dir=${dir:-$PWD}

branch=$(git -C "$dir" branch --show-current 2>/dev/null)
[ -n "$branch" ] || exit 0

jq -nc --arg branch "$branch" --arg dir "$dir" '{
  hookSpecificOutput: {
    hookEventName: "UserPromptSubmit",
    additionalContext: ("실행 폴더 " + $dir + " 의 현재 브랜치: " + $branch)
  }
}'
