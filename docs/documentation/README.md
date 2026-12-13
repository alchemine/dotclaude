# Documentation guide

프로젝트에 문서를 두거나 쓸 때 읽는 문서다.


## 문서를 두는 자리

프로젝트의 문서는 `docs/` 아래 네 자리에 둔다.

```
docs/
├─ logics/                지금 어떻게 동작하나
├─ plans/                 왜 이렇게 바꿨나
│  ├─ README.md           이슈마다 한 줄
│  └─ ${KEY}/README.md    이슈 문서
├─ experiments/           무엇을 재 봤나
│  ├─ README.md           실험마다 한 줄
│  └─ ${실험명}/
│     ├─ README.md        실험 기록
│     └─ data/            실험 코드, 노트북, 출력. git 에 올리지 않는다
└─ etc/                   위 셋에 넣기 애매한 것
   ├─ README.md           폴더마다 한 줄
   └─ ${이름}/            예: handoff
```

1. `plans`, `experiments`, `etc` 는 같은 모양이다. 맨 위 `README.md` 가 그 폴더를 정리하고, 항목마다 폴더 하나를 둔다.
2. 항목을 더하면 같은 작업 안에서 맨 위 `README.md` 에 한 줄을 더한다.
3. `logics` 는 `~/.claude/docs/logics/README.md` 를, `plans` 와 `experiments` 는 `/task` 를, `etc/handoff` 는 `/handoff` 를 따른다.
4. 프로젝트에 같은 쓰임의 폴더가 이미 있으면 그 폴더와 이름 규칙을 따른다.
