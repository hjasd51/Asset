// 국토부 API에서 지정한 월 범위를 받아 data/real-estate/<lawdCd>/<kind>/<yyyymm>.json 에 저장한다.
// 이미 파일이 있어도 덮어쓴다(신고기한 미완이던 최근월 재수집용). 받기에 실패하면 기존 파일은 유지된다.
//
// 사용: node scripts/backfill-real-estate.js <fromYmd> [toYmd]
//   예) node scripts/backfill-real-estate.js 202607 202612
// 끝나면 npm run build-cache 로 시계열 캐시를 다시 만들고 서버를 재시작할 것.

try {
  process.loadEnvFile();
} catch {
  // .env 없으면 molitClient가 안내 에러를 던진다
}

const fs = require("fs");
const path = require("path");
const store = require("../lib/realEstateStore");
const molitClient = require("../lib/molitClient");
const { shiftYmd } = require("../lib/analytics");

const dataDir = path.join(__dirname, "../data/real-estate");

function currentYmd() {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}`;
}

async function fetchOnce(lawdCd, kind, ymd) {
  let items = kind === "trade" ? await molitClient.fetchTrade(lawdCd, ymd) : await molitClient.fetchRent(lawdCd, ymd);
  if (kind === "jeonse") items = items.filter((i) => i.monthly_rent_10k === 0);
  return items;
}

async function main() {
  const from = process.argv[2];
  const to = process.argv[3] || currentYmd();
  if (!/^\d{6}$/.test(from || "") || !/^\d{6}$/.test(to)) {
    console.error("사용법: node scripts/backfill-real-estate.js <fromYmd> [toYmd]  (예: 202607 202612)");
    process.exit(1);
  }
  const months = [];
  for (let y = from; y <= to; y = shiftYmd(y, 1)) months.push(y);

  const regions = store.listRegions();
  let ok = 0;
  const failed = [];
  for (const region of regions) {
    for (const kind of ["trade", "jeonse"]) {
      for (const ymd of months) {
        let items;
        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            items = await fetchOnce(region.lawd_cd, kind, ymd);
            break;
          } catch (e) {
            if (attempt === 3) failed.push(`${region.name} ${kind} ${ymd}: ${e.message}`);
            else await new Promise((r) => setTimeout(r, 1500 * attempt));
          }
        }
        if (!items) continue;
        const file = path.join(dataDir, region.lawd_cd, kind, `${ymd}.json`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, JSON.stringify(items, null, 2), "utf8");
        ok++;
      }
    }
    console.log(`${region.name} 완료`);
  }
  console.log(`\n저장 ${ok}건, 실패 ${failed.length}건`);
  failed.forEach((f) => console.log("  실패:", f));
}

main();
