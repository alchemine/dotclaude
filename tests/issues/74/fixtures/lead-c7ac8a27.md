PR #2는 만들어졌고, 캐시 파일을 빼는 커밋과 PR 본문 갱신 결과를 기다리는 중이에요. 결과가 오면 merge 여부를 여쭐게요.

| 번호 | 검증 |
| ---- | ---- |
| 1 | 앞선 명령 출력의 `https://github.com/alchemine/dotfiles/pull/2`를 확인함 |
| 2 | 같은 출력의 `no checks reported`, `"mergeStateStatus":"CLEAN"`, `"mergeable":"MERGEABLE"`를 확인함 |
| 3 | `.gitignore`를 더하고 `__pycache__`를 빼는 커밋 명령을 실행함. 결과는 아직 받지 못함 |

**PR #2가 열렸고, 충돌 없이 merge 할 수 있는 상태예요.**

---

PR은 [alchemine/dotfiles#2](https://github.com/alchemine/dotfiles/pull/2)예요.¹
이 저장소에는 원격 CI가 없고, merge를 막는 것도 없어요.²
**캐시 파일을 빼는 커밋**은 올리는 중이에요.³

```
     [#1] Manage shared shell settings in one repo and link them into each machine
  ■  ├─ 시작 전 확인
  ■  ├─ 이슈 등록과 개발 브랜치
  ■  ├─ 이슈 문서, 재현 테스트, 로직 문서
  ■  ├─ 구현 전 보고
  ■  ├─ 구현과 테스트
  ■  ├─ 결과 문서화
  ■  ├─ 커밋 전 검수
     ├─ 커밋, PR
  ■  │  ├─ 커밋과 push
➤ ⊡  │  ├─ 캐시 파일 빼기 (feature/alchemine/1-manage-shared-shell-settings)
  ■  │  └─ PR
  □  └─ merge 와 정리
```