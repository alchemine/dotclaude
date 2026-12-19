// hooks/ 의 훅 파일 가운데 settings.json 에서 닿지 않아 돌지 않는 파일을 알려 준다.
// settings.json 은 git 에 올리지 않아서, 훅 파일을 더하거나 받은 뒤에도 등록은 기기마다 따로 해야 한다.
// 파일이 있다는 것만으로는 훅이 도는지 알 수 없으니, 훅을 더하거나 업데이트를 받은 뒤 이 스크립트로 확인한다.
//
// 닿는 파일은 두 가지다.
//   1. settings.json 의 hooks 에 있는 명령 글에 파일 이름이 나오는 파일.
//   2. 닿는 .mjs 파일이 './이름' 꼴의 import 나 export 로 부르는 파일.
//
// 쓰는 법: node ~/.claude/scripts/hooks/check-registration.mjs
// 빠진 파일이 없으면 아무것도 출력하지 않고 0 으로 끝난다. 있으면 파일 이름을 한 줄씩 출력하고 1 로 끝난다.
import { readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const IMPORT = /(?:import|export)[^'"]*['"]\.\/([^'"]+)['"]/g

const commandsOf = (settings) =>
  Object.values(settings.hooks ?? {})
    .flat()
    .flatMap((group) => group.hooks ?? [])
    .map((hook) => hook.command ?? '')

export function unreachableHooks(settings, hooksDir) {
  const files = readdirSync(hooksDir).sort()
  const commands = commandsOf(settings)
  const reached = new Set(files.filter((file) => commands.some((c) => c.includes(`/${file}`) || c.includes(` ${file}`))))
  const queue = [...reached]
  while (queue.length > 0) {
    const file = queue.shift()
    if (!file.endsWith('.mjs')) continue
    for (const [, target] of readFileSync(join(hooksDir, file), 'utf8').matchAll(IMPORT)) {
      const name = basename(target)
      if (files.includes(name) && !reached.has(name)) {
        reached.add(name)
        queue.push(name)
      }
    }
  }
  return files.filter((file) => !reached.has(file))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = join(homedir(), '.claude')
  const settings = JSON.parse(readFileSync(join(root, 'settings.json'), 'utf8'))
  const missing = unreachableHooks(settings, join(root, 'hooks'))
  if (missing.length > 0) {
    process.stdout.write(`${missing.join('\n')}\n`)
    process.exit(1)
  }
}
