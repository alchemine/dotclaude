// 여러 세션과 에이전트가 함께 고치는 파일을 잠근 채로 고치기 위한 잠금이다.
// 잠금은 lock 파일이다. 파일을 "없을 때만 만든다"로 열어 한 프로세스만 잡게 하고, 그 안에 pid 를 적는다.
// 잡은 프로세스가 끝났는데 lock 이 남아 있으면 그 lock 을 지우고 다시 잡는다. TIMEOUT_MS 안에 못 잡으면 예외를 던진다.
import { closeSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'

const RETRY_MS = 50
const TIMEOUT_MS = 10_000

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)

const alive = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    return error.code === 'EPERM'
  }
}

function acquire(lock) {
  const deadline = Date.now() + TIMEOUT_MS
  for (;;) {
    try {
      const fd = openSync(lock, 'wx')
      writeFileSync(fd, String(process.pid))
      closeSync(fd)
      return
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
    }
    let owner
    try {
      owner = Number(readFileSync(lock, 'utf8').trim())
    } catch (error) {
      if (error.code === 'ENOENT') continue
      throw error
    }
    if (owner && !alive(owner)) {
      rmSync(lock, { force: true })
      continue
    }
    if (Date.now() > deadline) throw new Error(`잠금을 ${TIMEOUT_MS}ms 안에 잡지 못했다: ${lock}`)
    sleep(RETRY_MS)
  }
}

// lock 을 잡은 채로 work() 를 부르고, 끝나면 lock 을 놓는다. work() 가 돌려준 값을 돌려준다.
export function withLock(lock, work) {
  acquire(lock)
  try {
    return work()
  } finally {
    rmSync(lock, { force: true })
  }
}

// 임시 파일에 쓴 뒤 rename 으로 바꿔 넣는다. 읽는 쪽이 반쯤 쓴 파일을 보지 않게 하려는 것이다.
export function writeAtomic(file, text) {
  const temp = `${file}.${process.pid}.tmp`
  writeFileSync(temp, text)
  renameSync(temp, file)
}
