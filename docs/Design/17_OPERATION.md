# 17. 운영 안내서 — 사무실 윈도우 PC

> 작성 2027-01-01 · 결정 D-71 · 설치, 배포, 백업, 복구, 문제가 생겼을 때의 순서입니다. 공통 기준은 [15_COMMON_POLICY.md](15_COMMON_POLICY.md)
> 명령은 모두 `C:\GongGanDaWon_Server\source\backend` 폴더에서 실행합니다.

## 1. 구조

```
인터넷 ─(공유기 80·443)→ Caddy(HTTPS 인증서 자동) → Node.js 서버(127.0.0.1:4000, 화면 + API) → MariaDB(127.0.0.1:3306)
                          └────── 감시 프로그램(작업 스케줄러 GongganDawon)이 둘을 켜고 지켜봄 ──────┘
```

| 폴더 (`C:\GongGanDaWon_Server`) | 내용 |
|---|---|
| `source` | GitHub에서 받은 소스. 배포 명령을 실행하는 곳 |
| `config` | `.env`(키와 비밀번호), `Caddyfile`, Caddy 인증서, `web.env`(화면 공개 값, 선택) |
| `releases` | 배포한 버전 (최근 5개). `current.txt`가 지금 쓰는 버전 |
| `bin` | `supervisor.mjs`(감시 프로그램), `caddy.exe` |
| `logs` · `run` | 날짜별 기록(30일) · 상태 파일 |
| `backup` | 암호화한 백업 (30일) |

- 업로드 파일은 `C:\GongGanDaWon_Storage\gonggandawon`에 있습니다.
- **주소는 `gonggandawon.kr` 하나**로 화면과 API를 함께 씁니다. `www.`·`app.`은 이 주소로 보내고, `api.`는 앱(9단계)이 쓸 API만 엽니다. 주소가 나뉘면 로그인이 주소마다 따로 되기 때문입니다.
- 감시 프로그램: 서버가 꺼지면 1·2·5·10·30초 간격으로 다시 켜고, 90초쯤 대답이 없으면 멈춘 것으로 보고 다시 켭니다. 매일 04:10에 백업하고, 그때 PC가 꺼져 있었으면 켜진 뒤에 합니다.

## 2. PC와 인터넷 준비

| 항목 | 기준 |
|---|---|
| PC | 윈도우 11 Pro, 메모리 16GB 이상, SSD 빈 공간 100GB 이상. **다른 일에 쓰지 않는 전용 PC를 권장** |
| 전원 | 무정전 전원 장치(UPS) 연결. BIOS에서 "정전 뒤 자동으로 켜기(Restore on AC Power Loss)" 켜기 |
| 윈도우 | 로그인 비밀번호, 디스크 암호화(BitLocker), 자동 업데이트 시간은 새벽으로 |
| 인터넷 | **고정 IP 필요** (알리고는 등록한 IP에서만 문자를 보냄). 통신사가 80·443 포트를 막지 않는지 확인 |
| 공유기 | 바깥 80·443 → 이 PC의 80·443. **3306과 4000은 절대 열지 않음** |
| 도메인 | `gonggandawon.kr`, `www`, `app`, `api`의 A 레코드를 고정 IP로 |
| 바깥 드라이브 | 백업을 한 벌 더 둘 외장 디스크 (NTFS). 네트워크 폴더(NAS)는 감시 프로그램 계정으로 쓸 수 없음 |

## 3. 처음 설치

1. **프로그램 설치**: Node.js 22 LTS, Git, MariaDB 12.1(root 비밀번호를 정하고 UTF-8 선택). `my.ini`의 `[mysqld]`에 `bind-address=127.0.0.1`을 적고 서비스를 다시 켭니다.
2. **소스 받기** (PowerShell)
   ```powershell
   git clone https://github.com/KIM-CHOONGHOON/Project_GongGanDawon.git C:\GongGanDaWon_Server\source
   ```
   ```powershell
   cd C:\GongGanDaWon_Server\source\backend
   ```
   ```powershell
   npm ci --omit=dev
   ```
3. **폴더와 설정 파일**: `npm run ops:init`. 키와 비밀번호가 새로 만들어져 `config\.env`에 적힙니다(화면에는 보이지 않음).
   - 메모장으로 열어 `SMS_API_KEY`·`SMS_USER_ID`·`SMS_SENDER_NO`(알리고), `BACKUP_COPY_DIR`(외장 디스크 폴더)을 채웁니다.
   - **`BACKUP_PASSWORD`를 종이나 비밀번호 관리자에 옮겨 적습니다.** 백업 안에 `.env`가 함께 들어 있어, 백업 파일과 이 비밀번호만 있으면 다른 PC에서 되살릴 수 있습니다. 반대로 이 비밀번호를 잃으면 백업을 열 수 없습니다.
4. **DB와 전용 계정**: `npm run ops:init -- db`. MariaDB root 비밀번호를 물어봅니다(저장하지 않음). 앱 계정은 자료를 읽고 쓰기만, 백업 계정은 읽기만 할 수 있습니다.
5. **공개 자료 옮기기**: 개발 PC에서 약관 4종을 게시한 뒤 `npm run ops:public -- export C:\옮길폴더\public.tar`, 이 파일을 운영 PC로 옮겨 `npm run ops:public -- import C:\옮길폴더\public.tar`. 플랫폼·영상·심볼·게시한 약관만 옮깁니다. **약관을 게시하지 않으면 회원 가입이 열리지 않습니다.**
6. **Caddy**: 공식 사이트(caddyserver.com)의 Windows amd64 파일을 받아 `bin\caddy.exe`로 넣습니다. 추가 플러그인은 필요 없습니다.
7. **첫 배포**: `npm run ops:deploy`
8. **감시 프로그램 등록**: 관리자 권한 PowerShell에서
   ```powershell
   powershell -ExecutionPolicy Bypass -File C:\GongGanDaWon_Server\source\deploy\windows\install-task.ps1 -CopyDir E:\GongGanBackup
   ```
   폴더 권한을 좁히고, 방화벽에 80·443만 열고, 절전을 끄고, PC를 켤 때 자동으로 실행하게 합니다. 해제는 `-Remove`.
9. **첫 관리자**: `https://gonggandawon.kr`에서 가입한 뒤 `npm run ops:make-admin`. 직원 관리자가 한 명도 없을 때만 됩니다. 이어서 관리 화면에서 두 번째 관리자를 지정합니다.
10. **점검**: `npm run ops:check` — "문제"가 없어야 합니다. PC를 껐다 켜서 로그인하지 않아도 사이트가 열리는지도 확인합니다.

## 4. 새 버전 배포

1. 개발 PC에서 `npm test`와 `npm run test:int`를 통과시키고 GitHub에 올립니다.
2. 운영 PC에서 `git pull` → `npm ci --omit=dev` → `npm run ops:deploy`

| 순서 | 하는 일 | 실패하면 |
|---|---|---|
| 1~3 | 새 폴더에 설치, 단위 시험, 화면 빌드 (약 1분, 사이트는 그대로 열림) | 새 폴더를 지우고 끝 |
| 4 | 설계 파일과 DB 비교. 없는 표·칸·코드·메시지를 알려 줌 | 멈춤. `CREATE_TABLES.sql` 아래쪽 변경 안내를 root 계정으로 적용한 뒤 다시 |
| 5 | 백업 | 멈춤 |
| 6 | 바꿔 켜기 (몇 초 끊김). 세 번 연속 꺼지거나 60초 안에 대답하지 않으면 이전 버전으로 자동 복귀 | 이전 버전으로 돌아감 |

- 문제를 나중에 알았으면 `npm run ops:deploy -- --rollback`. **DB는 되돌리지 않습니다.**
- 통합 시험(`test:int`)은 DB를 만들고 지우므로 운영 PC에서 실행하지 않습니다.

## 5. 백업과 복구

| 항목 | 기준 |
|---|---|
| 내용 | DB 전체, 업로드 파일, 설정 파일(`.env`) — 한 파일로 묶어 암호화(AES-256-GCM) |
| 시각 | 매일 04:10, 배포하기 전, 직접 `npm run ops:backup` |
| 확인 | 만들 때마다 다시 풀어 끝까지 읽어 봄. 실패하면 직원 관리자에게 알림 |
| 보관 | 이 PC와 외장 디스크에 30일 (최근 7개는 더 오래돼도 남김). **탈퇴한 회원의 정보도 백업에서 30일 뒤 사라짐** |
| 잃을 수 있는 자료 | 마지막 백업 뒤의 자료 (최대 하루) |

- 외장 디스크 2개를 매주 바꿔 끼우고 하나는 사무실 밖에 둡니다(화재·랜섬웨어 대비).
- **분기마다 복구 연습**: `npm run ops:restore -- 백업파일 --db gdw_practice --storage C:\practice`로 풀어 보고, 끝나면 연습용 DB와 폴더를 지웁니다.

**다른 PC에서 되살리기**
1. §3의 1~2번을 합니다.
2. `npm run ops:restore -- 백업파일 --env-out C:\GongGanDaWon_Server\config\.env` (백업 비밀번호 입력)
3. `npm run ops:restore -- 백업파일 --db gonggandawon --storage C:\GongGanDaWon_Storage` (root 비밀번호 입력)
4. `npm run ops:init` → `npm run ops:init -- db` (표는 그대로 두고 계정만 만듦) → §3의 6~8번, 10번

- 복구는 비어 있는 DB와 폴더에만 합니다. 지금 DB를 백업으로 바꿔야 하면 새 이름으로 복구한 뒤 `.env`의 `DB_NAME`을 바꾸고 `npm run ops:init -- db`로 계정 권한을 맞춥니다. 확인이 끝나기 전에는 이전 DB를 지우지 않습니다.

## 6. 문제가 생겼을 때

| 증상 | 순서 |
|---|---|
| 사이트가 열리지 않음 | ① `npm run ops:check` ② "서버 응답"이 정상이면 공유기·인터넷·Caddy(`logs\caddy-날짜.log`) ③ 문제면 `logs\server-날짜.log`의 마지막 부분 |
| 감시 프로그램이 꺼짐 | 작업 스케줄러 → `GongganDawon` → 실행 |
| 서버만 다시 켜기 | `C:\GongGanDaWon_Server\run\command.txt` 파일에 `restart`라고 적어 저장 (`stop`은 모두 멈춤, `backup`은 바로 백업) |
| 배포한 뒤 이상함 | `npm run ops:deploy -- --rollback` |
| 백업 실패 알림 | `npm run ops:check`의 [백업]. 대개 외장 디스크가 빠졌거나 공간이 부족함 |
| PC 고장 | §5 "다른 PC에서 되살리기" |
| 키나 비밀번호가 새어 나감 | `.env`의 `JWT_SECRET`을 바꾸고 다시 켜면 모든 회원이 로그아웃됨. DB 비밀번호는 바꾼 뒤 `npm run ops:init -- db`. **`USER_DATA_*`·`PWD_PEPPER`·`SITE_SECRET_ENC_KEY`는 바꾸면 기존 자료를 읽지 못하므로 바꾸지 않음** |

## 7. 정기 점검

| 주기 | 할 일 |
|---|---|
| 매주 | `npm run ops:check`, 외장 디스크 바꾸기 |
| 매달 | 윈도우·MariaDB·Node.js·Caddy 보안 업데이트(백업한 뒤), 빈 공간 확인 |
| 분기 | 복구 연습 |
| 반년 | 직원 관리자 목록과 사이트 키 만료 확인 |

## 8. 확인한 것과 남은 것

- 개발 PC의 임시 폴더에서 설치 → 배포 → 점검 → 백업 → 복구 → 잘못된 버전 자동 복귀를 실제로 해 보았고, `backend/test-int/12_ops.test.mjs`가 계속 확인합니다.
- **아직 확인하지 못한 것**: 작업 스케줄러 등록(`install-task.ps1`, 문법만 확인), Caddy와 인증서 발급, 밖에서의 접속, 알리고 실제 발송. 운영 PC를 정하면 §3 순서대로 확인합니다.
- **윈도우 PC 운영의 한계**: 정전, 인터넷 장애, 윈도우 재시작 동안 사이트가 멈춥니다. 회원이 늘면 리눅스 클라우드로 옮기는 것을 다시 검토합니다. 백업을 리눅스에 풀 때는 표 이름의 대소문자(`lower_case_table_names`)를 맞춰야 합니다.
