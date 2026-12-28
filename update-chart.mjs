// 애플뮤직 한국 TOP 100을 받아 chart-data.js로 저장한다.
// 실행: node update-chart.mjs
import { writeFile } from "node:fs/promises";

const URL_CHART =
  "https://rss.marketingtools.apple.com/api/v2/kr/music/most-played/100/songs.json";
const MAX_TRIES = 5;

async function fetchFeed() {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(URL_CHART, { signal: AbortSignal.timeout(10_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { feed } = await res.json();
      if (!feed?.results?.length) throw new Error("순위 데이터가 비어 있습니다.");
      return feed;
    } catch (error) {
      if (attempt === MAX_TRIES) throw error;
      console.warn(`${attempt}번째 시도 실패(${error.message}), 다시 시도합니다.`);
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
}

const feed = await fetchFeed();
const data = {
  updated: new Date(feed.updated).toISOString(),
  songs: feed.results.map((song, index) => ({
    rank: index + 1,
    name: song.name,
    artist: song.artistName,
    artwork: song.artworkUrl100.replace("100x100bb", "200x200bb"),
    url: song.url,
  })),
};

await writeFile(
  new URL("chart-data.js", import.meta.url),
  `window.CHART_DATA = ${JSON.stringify(data, null, 2)};\n`
);
console.log(`${data.songs.length}곡을 chart-data.js에 저장했습니다.`);
