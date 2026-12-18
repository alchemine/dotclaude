#!/bin/bash
# UserPromptSubmit 훅: 이 세션의 ID 를 맥락에 넣는다. 토픽 파일(~/.claude/topics/${토픽 ID}/metadata.json)의 sessions 에 이 ID 를 적는다.
# 입력에 session_id 가 없으면 아무것도 출력하지 않는다.

id=$(jq -r '.session_id // empty' 2>/dev/null)
[ -n "$id" ] || exit 0

jq -nc --arg id "$id" '{
  hookSpecificOutput: {
    hookEventName: "UserPromptSubmit",
    additionalContext: ("이 세션의 ID: " + $id)
  }
}'
