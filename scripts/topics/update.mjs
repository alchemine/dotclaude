// 토픽 파일(~/.claude/topics/${토픽 ID}/metadata.json)을 잠근 채로 읽고 고쳐 쓴다.
// 여러 세션과 에이전트가 같은 토픽을 함께 고쳐도, 한 쪽이 읽은 뒤 다른 쪽이 쓴 변경을 덮어쓰지 않게 하려는 것이다.
// 잠금은 같은 폴더의 lock 파일이고, 잡는 법은 scripts/lib/lock.mjs 를 따른다.
//
// 쓰는 법:
//   node update.mjs --create <토픽 ID> <토픽 제목>   새 토픽 폴더를 만든다. 같은 ID 의 폴더가 있으면 실패한다.
//   node update.mjs <토픽 ID> '<JavaScript 문장>'     토픽을 t 로 받아 고친다. e.g. 't.tasks.find((x) => x.id === "7").state = "done"'
// TOPICS_DIR 환경 변수로 토픽 폴더를 바꿀 수 있다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

import { withLock, writeAtomic } from '../lib/lock.mjs'

const TOPICS_DIR = process.env.TOPICS_DIR ?? join(homedir(), '.claude', 'topics')

// 토픽 폴더의 metadata.json 을 잠근 채로 읽어 change(t) 로 고치고 다시 쓴다. 고친 토픽을 돌려준다.
export function updateTopic(id, change) {
  const dir = join(TOPICS_DIR, id)
  const file = join(dir, 'metadata.json')
  if (!existsSync(file)) throw new Error(`토픽이 없다: ${file}`)
  return withLock(join(dir, 'lock'), () => {
    const topic = JSON.parse(readFileSync(file, 'utf8'))
    change(topic)
    writeAtomic(file, `${JSON.stringify(topic, null, 2)}\n`)
    return topic
  })
}

// 새 토픽 폴더와 빈 토픽 파일을 만든다. 폴더 만들기가 원자적이라, 같은 ID 를 두 세션이 동시에 만들어도 하나만 성공한다.
export function createTopic(id, title) {
  if (!/^[A-Z0-9_]+$/.test(id)) throw new Error(`토픽 ID 는 영문 대문자, 숫자, _ 만 쓴다: ${id}`)
  mkdirSync(TOPICS_DIR, { recursive: true })
  mkdirSync(join(TOPICS_DIR, id))
  writeFileSync(join(TOPICS_DIR, id, 'metadata.json'), `${JSON.stringify({ id, title, sessions: {}, tasks: [] }, null, 2)}\n`)
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  if (args[0] === '--create') {
    createTopic(args[1], args[2])
  } else {
    const [id, statement] = args
    updateTopic(id, new Function('t', statement))
  }
}
