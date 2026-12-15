좋은 생각이에요. 다만 `~/.claude` 저장소에 넣지 말고 dotfiles 전용 저장소를 따로 만드는 걸 권해요.

| 번호 | 검증 |
| ---- | ---- |
| 1 | 앞선 비교에서 oci만 다른 설정 파일과 1.24.2 버전을 쓰는 것을 확인함 |
| 2 | CLAUDE.md 4계명에 "도구는 용도를 하나만 맡는다"는 문장이 있음 |
| 3 | 앞선 확인에서 localhost는 `.zshrc`, local-2는 `.zshrc`, oci는 `.bashrc`에서 starship을 켬 |
| 4 | chezmoi 공식 문서에서 기기별 값, `.tmpl` 템플릿, `.chezmoiignore`를 확인함 |
| 5 | 검색 결과의 starship 소스에서 `hostname.ssh_only`의 기본값이 `true`임을 확인함 |

**설정을 저장소로 관리하는 쪽이 맞고, 그 저장소는 `~/.claude`와 따로 둬야 해요.**
**제안: dotfiles 저장소를 새로 만들어 chezmoi로 관리하고, 프롬프트는 starship 설정 파일 하나로 합치세요.**

---

지금도 oci 하나만 **설정이 따로 놀고 있어서**, 손으로 맞추는 방식으로는 앞으로도 서로 달라질 거예요.¹
`~/.claude` 저장소는 Claude 설정만 맡으니, 셸 설정까지 넣으면 한 저장소가 두 가지 일을 하게 돼요.²
그리고 셸이 서버마다 달라서 starship을 켜는 파일도 zsh용과 bash용으로 갈려요.³

이 차이는 chezmoi가 **기기별 템플릿**으로 한 저장소 안에서 처리할 수 있어요.⁴
starship 설정은 서버마다 나눌 필요가 없고, 호스트 이름은 기본값대로 두면 SSH로 접속했을 때만 보여요.⁵

가장 큰 반론은 "파일 몇 개뿐이니 git과 심볼릭 링크면 충분하다"는 것이었어요. 하지만 rc 파일이 셸마다 다르니 템플릿을 쓸 수 있는 chezmoi 쪽이 나아요.

정할 것이 하나 있어요. 합칠 때 프롬프트를 어느 쪽 모양에 맞출까요? 지금 쓰는 두 가지는 이렇습니다.
- localhost·local-2: 한 줄, 간결함
- oci: 두 줄에 시간과 Python 버전이 보임

```
     세 서버 프롬프트 설정 비교
➤ ⊡  └─ dotfiles 관리 방식 논의
```

Sources:
- [chezmoi — Manage machine-to-machine differences](https://chezmoi.io/user-guide/manage-machine-to-machine-differences)
- [starship hostname config source (1.25.1)](https://docs.rs/crate/starship/1.25.1/source/src/configs/hostname.rs)
- [starship hostname module source](https://docs.rs/crate/starship/latest/source/src/modules/hostname.rs)