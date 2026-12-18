// 화면용 변환: 답변 끝에 그 세션의 토픽 작업트리를 화면에서만 붙인다. 기록과 Claude 가 보는 글에는 작업트리가 들어가지 않는다.
// 작업트리는 ~/.claude/topics/${토픽 ID}/metadata.json 가운데 sessions 에 이 세션 ID 가 있는 토픽마다 scripts/topics/render.mjs 로 그린다.
// 도구 호출 사이의 짧은 글에는 붙이지 않고, 답변 템플릿의 "### 합" 줄이 있는 메시지에만 붙인다.
// 터미널에서는 글이 줄 묶음으로 나뉘어 오므로, "### 합" 을 보았는지를 메시지마다 임시 파일에 적어 마지막 묶음까지 넘긴다.
// TOPICS_DIR 환경 변수로 토픽 폴더를 바꿀 수 있다. hooks/message-display.mjs 가 이 변환을 부른다.
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'

import { renderTopic } from '../scripts/topics/render.mjs'

const MARKER = /^###\s+합\s*$/m

// 살아 있는 세션 ID 의 Set 을 돌려준다. Claude Code 가 세션마다 ~/.claude/sessions/${pid}.json 에 pid 와 sessionId 를 적으므로,
// 그 pid 의 프로세스가 있는 세션만 담는다. SESSIONS_DIR 환경 변수로 폴더를 바꿀 수 있다.
function liveSessions() {
  const dir = process.env.SESSIONS_DIR ?? join(homedir(), '.claude', 'sessions')
  const live = new Set()
  if (!existsSync(dir)) return live
  for (const name of readdirSync(dir).filter((n) => n.endsWith('.json'))) {
    try {
      const { pid, sessionId } = JSON.parse(readFileSync(join(dir, name), 'utf8'))
      try {
        process.kill(pid, 0)
      } catch (error) {
        if (error.code !== 'EPERM') continue
      }
      if (sessionId) live.add(sessionId)
    } catch {
      // 읽을 수 없는 세션 파일은 건너뛴다.
    }
  }
  return live
}

// 지난 답변을 그린 뒤로 state 가 바뀌었거나 새로 생긴 작업의 ID 를 돌려준다. 그 작업은 지금 하는 작업의 가지 밖에 있어도 보이게 한다.
// 세션과 토픽마다 임시 파일에 메시지 ID 와 작업마다의 state 를 적어 둔다. 같은 메시지를 다시 그리면 그 앞 메시지의 state 와 견준다.
function changedTasks(sessionId, messageId, topic) {
  const file = join(tmpdir(), `claude-topic-snapshot-${sessionId}-${topic.id}.json`)
  const states = Object.fromEntries((topic.tasks ?? []).map((task) => [task.id, task.state]))
  let saved
  try {
    saved = JSON.parse(readFileSync(file, 'utf8'))
  } catch {
    saved = undefined
  }
  const before = saved?.messageId === messageId ? saved.before : saved?.states
  writeFileSync(file, JSON.stringify({ messageId, before, states }))
  if (!before) return new Set()
  return new Set(Object.keys(states).filter((id) => before[id] !== states[id]))
}

// 이 세션이 들어 있는 토픽마다 작업트리를 그려 코드 블록으로 돌려준다. 없으면 빈 글이다.
function topicTrees(sessionId, messageId) {
  const dir = process.env.TOPICS_DIR ?? join(homedir(), '.claude', 'topics')
  if (!sessionId || !existsSync(dir)) return ''
  const live = liveSessions()
  const blocks = []
  for (const name of readdirSync(dir).sort()) {
    const file = join(dir, name, 'metadata.json')
    if (!existsSync(file)) continue
    try {
      const topic = JSON.parse(readFileSync(file, 'utf8'))
      if (!topic.sessions?.[sessionId]) continue
      const changed = changedTasks(sessionId, messageId, topic)
      blocks.push(`\`\`\`\n${renderTopic(topic, sessionId, { live, changed })}\n\`\`\``)
    } catch {
      // 읽을 수 없는 토픽 파일은 건너뛴다.
    }
  }
  return blocks.length > 0 ? `\n\n---\n\n${blocks.join('\n\n')}\n` : ''
}

// MessageDisplay 입력 한 묶음을 받아, 화면에 보일 글을 돌려준다.
export function appendTopicTree({ session_id: sessionId, message_id: id, index = 0, final, delta = '' }) {
  const mark = join(tmpdir(), `claude-topic-tree-${id}`)
  const seen = MARKER.test(delta) || (index > 0 && existsSync(mark))
  // final 이 없으면 글 전체가 한 번에 온 것으로 본다.
  if (final === false) {
    if (seen) writeFileSync(mark, '1')
    return delta
  }
  rmSync(mark, { force: true })
  const trees = seen ? topicTrees(sessionId, id) : ''
  return trees ? `${delta.replace(/\s+$/, '')}${trees}` : delta
}
