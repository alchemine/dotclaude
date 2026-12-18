// 피드백 기록의 값(~/.claude/docs/feedbacks/metadata.jsonl)을 잠근 채로 덧붙이거나 고친다.
// 기록 에이전트 여럿과 refine 이 함께 써도, 한 쪽의 변경이 다른 쪽에 덮어써지지 않게 하려는 것이다.
// 잠금은 같은 폴더의 lock 파일이고, 잡는 법은 scripts/lib/lock.mjs 를 따른다. 키의 뜻은 docs/feedbacks/README.md 의 Table 2 에 있다.
//
// 쓰는 법:
//   node metadata.mjs append '<JSON 객체>'              새 기록의 줄을 덧붙인다. 같은 number 가 이미 있으면 실패한다.
//   node metadata.mjs set <번호> '<JavaScript 문장>'     그 번호의 기록을 r 로 받아 고친다. e.g. 'r.reflected = true'
// FEEDBACKS_DIR 환경 변수로 폴더를 바꿀 수 있다.
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

import { withLock, writeAtomic } from '../lib/lock.mjs'

const DIR = process.env.FEEDBACKS_DIR ?? join(homedir(), '.claude', 'docs', 'feedbacks')
const FILE = join(DIR, 'metadata.jsonl')
const KEYS = ['number', 'title', 'category', 'date', 'model', 'effort', 'session', 'reflected']
const CATEGORIES = ['missing', 'ambiguous', 'violated']

const read = () => (existsSync(FILE) ? readFileSync(FILE, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line)) : [])
const write = (records) => writeAtomic(FILE, records.map((record) => `${JSON.stringify(record)}\n`).join(''))

// 키가 Table 2 와 같고 값이 정해진 꼴인지 본다. 맞지 않으면 예외를 던진다.
function check(record) {
  const keys = Object.keys(record)
  if (keys.length !== KEYS.length || !KEYS.every((key) => keys.includes(key))) throw new Error(`키는 ${KEYS.join(', ')} 이어야 한다`)
  if (!Number.isInteger(record.number)) throw new Error('number 는 정수다')
  if (!CATEGORIES.includes(record.category)) throw new Error(`category 는 ${CATEGORIES.join(', ')} 가운데 하나다`)
  if (typeof record.reflected !== 'boolean') throw new Error('reflected 는 true 나 false 다')
}

// 새 기록의 줄을 덧붙인다.
export function appendRecord(record) {
  check(record)
  withLock(join(DIR, 'lock'), () => {
    const records = read()
    if (records.some((r) => r.number === record.number)) throw new Error(`${record.number}번 기록이 이미 있다`)
    write([...records, Object.fromEntries(KEYS.map((key) => [key, record[key]]))])
  })
}

// 그 번호의 기록을 change(r) 로 고친다.
export function setRecord(number, change) {
  withLock(join(DIR, 'lock'), () => {
    const records = read()
    const record = records.find((r) => r.number === number)
    if (!record) throw new Error(`${number}번 기록이 없다`)
    change(record)
    check(record)
    write(records)
  })
}

if (import.meta.main) {
  const [command, ...args] = process.argv.slice(2)
  if (command === 'append') appendRecord(JSON.parse(args[0]))
  else if (command === 'set') setRecord(Number(args[0]), new Function('r', args[1]))
  else throw new Error('쓰는 법: append <JSON> | set <번호> <JavaScript 문장>')
}
