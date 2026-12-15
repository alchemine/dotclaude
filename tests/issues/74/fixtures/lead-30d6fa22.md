chezmoi는 여러 컴퓨터의 설정 파일(dotfiles)을 한 git 저장소로 관리해 주는 도구예요.

| 번호 | 검증 |
| ---- | ---- |
| 1 | 앞선 검색 결과의 chezmoi 문서 요약에서 "주목적은 여러 기기의 설정 파일 관리"임을 확인함 |
| 2 | 같은 결과에서 `.tmpl` 파일이 기기마다 렌더링되고 Go `text/template` 문법을 쓴다는 것을 확인함 |
| 3 | 같은 결과에서 기기마다 `~/.config/chezmoi/chezmoi.toml`에 값을 둔다는 것을 확인함 |
| 4 | 같은 결과에서 `.chezmoiignore`로 기기마다 파일을 뺄 수 있다는 것을 확인함 |
| 5 | 같은 결과에서 `chezmoi diff`와 `chezmoi apply` 명령을 확인함 |

**chezmoi는 설정 파일을 저장소 하나에 모아 두고, 각 컴퓨터에 그 컴퓨터에 맞는 모양으로 깔아 주는 도구예요.**

---

이 도구는 **여러 컴퓨터의 설정 파일을 한곳에서 관리**하려고 만들어졌어요.¹
파일 이름 끝에 `.tmpl`을 붙이면, 그 파일 안에 "이 컴퓨터면 이 줄, 저 컴퓨터면 저 줄" 같은 조건을 쓸 수 있어요.²
조건에 쓰는 값은 컴퓨터마다 `~/.config/chezmoi/chezmoi.toml`에 따로 적어 둬요.³

어떤 컴퓨터에는 아예 필요 없는 파일은 `.chezmoiignore`에 적어 그 컴퓨터에서만 빼요.⁴
고친 내용은 `chezmoi diff`로 무엇이 바뀌는지 먼저 보고, **`chezmoi apply`로 실제 파일에 반영**해요.⁵

지금 상황에 대어 보면 이렇게 쓸 수 있어요.

```
dotfiles 저장소 하나
├─ starship.toml   → 세 서버에 똑같이 깔림
├─ .zshrc          → localhost, local-2에 깔림
└─ .bashrc.tmpl    → oci에 깔림. 서버마다 다른 줄은 조건으로 나눔
```

```
     세 서버 프롬프트 설정 비교
➤ ⊡  └─ dotfiles 관리 방식 논의
```

Sources:
- [chezmoi — Manage machine-to-machine differences](https://chezmoi.io/user-guide/manage-machine-to-machine-differences)