# 작업 인수인계서

> 작성일: 2026-12-19
> 브랜치: main (원격 `https://github.com/hjasd51/Asset`, 최신 커밋 `1b36abf`)
> 프로젝트: 서울 아파트 실거래가 분석 앱 (현재 작업 폴더: `C:\Claude\Asset` — **git 저장소 아님**, 아래 참고)

---

## 이번 세션 완료 작업 (2026-12-19)

**증상**: 서버를 열면 10월이 0으로 표시됨. **원인**: 오늘(12월) 기준 "2개월 전"인 2026-10 데이터가 로컬에 없었음(데이터가 `202609`까지만 있고 9월도 일부만 수집). 코드 버그 아님.

- **MOLIT API 키 재발급 후 `.env` 복구**: 회사 클라우드 소실로 기존 `.env` 분실. data.go.kr에서 재발급한 **Decoding 키**를 `C:\Claude\Asset\.env`의 `MOLIT_SERVICE_KEY`에 설정. `.env`는 `.gitignore` 대상이라 저장소에 없음. `.env.example`은 만들었으나 이름을 `.env`로 바꿔 쓴 상태라 저장소에는 없음
- **`scripts/backfill-real-estate.js` 신규 작성** (이전에 있던 파일이 소실돼 복구): `node scripts/backfill-real-estate.js <fromYmd> [toYmd]` — 25개 구 매매/전세를 API로 받아 **기존 파일을 덮어씀**, 실패 시 3회 재시도 후 기존 파일 유지
- **데이터 재수집**: 202607~202612, 25구 x 매매/전세 = 300건 저장, 실패 0. 12월은 947건뿐(신고기한 미완, 앱은 쓰지 않음)
- **시계열 캐시 재생성** (`npm run build-cache`): cutoff `202607` → `202610`. 10월 서울 매매 4,599건/평당 5,422만원, 전세 9,076건 확인
- **push 완료**: 위 변경(스크립트, 캐시 2개, 7~12월 데이터)을 `main`에 `1b36abf`로 push → Vercel/Render 자동 배포 트리거됨

> 이 세션 이전(2026-10-26 ~ 11-20) 작업 요약: 홈 "준비 중" 영역 제거 + 지도 폭 조정, 추이 차트 동 드릴다운·연도별 급지 뱃지·컨트롤(매매/전세, 구 드릴다운, 기간, 전년비교). 코드 변경은 이번 세션에 없음.

---

## 현재 코드 상태

| 파일 | 역할 / 변경 내용 |
|------|-----------------|
| `client/src/components/SeoulTrendChart.tsx` | 서울/구/동 단위 월별 추이 차트. 상태: `kind`, `scope`(구), `dong`, `dongOptions`, `period`, `showYoY`. URL 분기: `scope && dong` → `dong-time-series-all`, `scope`만 → `district-time-series`, 없으면 `seoul-time-series`. `scope` 변경 시 `dong` 초기화. `makeYearTierPlugin`이 연도 구분선·라벨·급지 뱃지를 캔버스에 직접 그림 |
| `client/src/lib/tier.ts` | 급지 임계값(`TIERS`)과 `getTierFill`/`getTierShort`. `SeoulMap.tsx`와 `SeoulTrendChart.tsx`가 공유 |
| `client/src/pages/Home.tsx` | 요약 카드 → 구별 히트맵 지도(단독 카드) → 지역별 월별 추이 순서 |
| `client/src/components/SeoulMap.tsx` | 구별 히트맵 지도 (모드 탭 + 전월/전년 토글) |
| `lib/analytics.js`, `routes/analytics.js` | 변경 없음 (`/district-yearly`는 추가했다가 되돌림) |

**동 드롭다운 데이터 출처**: `GET /api/analytics/dong-ranking?district=&dealYmd=&kind=`의 응답에서 동 이름만 뽑아 가나다순 정렬. `dealYmd`는 신고기한(30일) 때문에 최근월이 미완이라 **2개월 전** 기준(`DONG_LIST_YMD`, 모듈 로드 시점에 계산)을 사용합니다.

**뱃지 레이아웃 수치** (`makeYearTierPlugin`): x축 `afterFit` `scale.height += 50`, 연도 라벨 `xScale.bottom - 46`(10px), 뱃지 중심 `xScale.bottom - 18`.

---

## 다음 세션 할 일 (우선순위 순)

- [ ] **작업 폴더를 git 저장소로 만들기**: `C:\Claude\Asset`에 `.git`이 없음. 이번엔 원격을 임시 clone(scratchpad)해서 변경 파일만 복사해 커밋/push함. 해결책: 이 폴더에서 `git init` + `git remote add origin https://github.com/hjasd51/Asset` + `git fetch` + `git reset origin/main`(작업 파일 유지), 또는 새로 clone한 폴더로 옮겨 작업. 이 PC에는 git 사용자 설정이 없음(커밋 시 작성자 `hjasd51` 수동 지정함) → `git config --global user.name/email` 설정 필요
- [ ] **배포 사이트에서 10월 값 확인**: Vercel(프론트)/Render(백엔드) 배포 완료 후 홈에서 10월 값이 0이 아닌지 확인. Render 무료 플랜은 첫 응답이 느릴 수 있음
- [ ] **Render 환경변수 `MOLIT_SERVICE_KEY` 확인**: 서버가 운영 중 API를 직접 호출한다면 새로 받은 키로 맞춰져 있어야 함 (키 값은 문서에 적지 말 것)
- [ ] **로컬 화면 확인**: 백엔드(3000)는 새 데이터로 재시작 확인됨. 프론트(5173)는 안 떠 있었음 → `npm run dev`로 띄운 뒤 `http://localhost:5173` 홈의 "2026년 10월 매매 기준" 요약·지도에 값이 나오는지 확인 (안 되면 Ctrl+Shift+R)
- [ ] **데이터 정기 갱신 절차 정리**: 매월 `node scripts/backfill-real-estate.js <최근 2~3개월 전> ` → `npm run build-cache` → 서버 재시작 → push. 신고기한 때문에 최근 2~3개월은 매번 덮어써 다시 받을 것
- [ ] **동 드릴다운 실동작 검증** (이전 세션에서 이월): 구 선택 → 동 선택 → 구 변경(동 초기화) → 매매/전세 전환 시 동 목록 재조회, 동 데이터가 적을 때 차트 모양, 다크모드/모바일 확인
- [ ] **동 드롭다운 엣지 케이스** (`SeoulTrendChart.tsx`): `dong-ranking` fetch 실패 시 조용히 사라짐, `kind` 전환 때 선택된 `dong`이 새 `dongOptions`에 없을 가능성
- [ ] (선택) 지도 카드 옆 여백 활용 여부 재논의 — 현재 `lg:max-w-xl`

---

## 메모 / 주의사항

- **이 PC에서 `node`가 PATH에 없음**: 설치 경로 `C:\Program Files\nodejs\node.exe`. PowerShell은 `$env:Path += ";C:\Program Files\nodejs"`, bash는 `export PATH="$PATH:/c/Program Files/nodejs"` 후 `node`/`npm` 사용
- **MOLIT 키는 Decoding 키**를 `.env`에 넣을 것(`lib/molitClient.js`가 그대로 사용). 샘플 문구가 남아 있으면 403이 남
- **`.env` 확인 시 값 노출 주의**: 키 값을 출력하지 말고 길이/placeholder 포함 여부만 확인

- **Bash 권한 (Windows git-bash)**: `kill`/`pkill`/`taskkill`이 차단되어 있음. 서버 재시작이 필요하면 사용자에게 직접 요청하거나 명시적 허용을 받고 `taskkill //PID <pid> //F` 사용
- **백그라운드 서버**: `run_in_background: true` 사용 권장. 같은 포트(백엔드 3000, 클라이언트 5173)가 이미 떠 있으면 `EADDRINUSE`이므로 먼저 `netstat -ano | grep :3000`으로 확인
- **서버 캐시**: `npm run dev`(백엔드)는 `node server.js`(nodemon 아님) → `lib/`, `routes/` 수정 시 수동 재시작 필수. 로컬 서버가 오래 떠 있었다면 최신 코드가 아닐 수 있음
- **브라우저 실동작 검증 방법**: 프로젝트 전용 run 스킬 없음. 격리된 임시 디렉토리에 `npm install playwright` 후 `chromium.launch({ channel: 'chrome', headless: true })`로 시스템 Chrome 구동. 프로젝트 `package.json`은 건드리지 않음
- **`avgPricePerPyeong10k` 단위**: 만원/평. 표시 시 `/10000`해 억 단위로 환산. `tier.ts` 임계값도 같은 단위(최상 12000=12억, 상 7000=7억 등)
- **MOLIT 데이터 특성**: 계약일 기준·신고 완료 건만 포함. 미신고 건은 DB에 없어 최근 1~2개월 수치가 낮게 나옴. 추이 차트와 급지 뱃지 모두 보정 없이 표시하기로 이전에 결정 (최근월이 포함된 연도의 뱃지는 실제보다 낮은 급지로 보일 수 있음)
- **배포**: Vercel(프론트) + Render(백엔드), `main` push 시 자동 배포
