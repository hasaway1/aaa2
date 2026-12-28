const chartEl = document.querySelector("#chart");
const messageEl = document.querySelector("#message");
const updatedEl = document.querySelector("#updated");
const searchEl = document.querySelector("#search");

// chart-data.js가 없으면 undefined
const data = window.CHART_DATA;

function createSpan(className, text) {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = text;
  return span;
}

function createItem(song) {
  const item = document.createElement("li");
  if (song.rank <= 3) item.className = "top";

  const link = document.createElement("a");
  link.className = "song";
  link.href = song.url;
  link.target = "_blank";
  link.rel = "noopener";

  const artwork = document.createElement("img");
  artwork.className = "artwork";
  // 1~3위 카드는 크게 보이므로 고해상도 이미지를 쓴다.
  artwork.src =
    song.rank <= 3 ? song.artwork.replace("200x200bb", "500x500bb") : song.artwork;
  artwork.alt = "";
  artwork.width = 56;
  artwork.height = 56;
  artwork.loading = "lazy";

  const info = document.createElement("span");
  info.append(createSpan("name", song.name), createSpan("artist", song.artist));

  link.append(createSpan("rank", song.rank), artwork, info);
  item.append(link);
  return item;
}

function showMessage(text) {
  messageEl.textContent = text;
  messageEl.hidden = !text;
}

function render() {
  const keyword = searchEl.value.trim().toLowerCase();
  const songs = data.songs.filter((song) =>
    `${song.name} ${song.artist}`.toLowerCase().includes(keyword)
  );
  chartEl.replaceChildren(...songs.map(createItem));
  showMessage(songs.length ? "" : "검색 결과가 없습니다.");
}

if (data) {
  const updated = new Date(data.updated).toLocaleString("ko-KR", {
    dateStyle: "long",
    timeStyle: "short",
  });
  updatedEl.textContent = `${updated} 기준`;
  searchEl.addEventListener("input", render);
  render();
} else {
  searchEl.hidden = true;
  showMessage("순위 데이터가 없습니다. node update-chart.mjs를 실행하세요.");
}
