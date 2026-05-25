const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");

const audio = document.getElementById("audio");
const cover = document.getElementById("cover");
const title = document.getElementById("title");
const artist = document.getElementById("artist");

const playBtn = document.getElementById("play");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");

const playlist = document.getElementById("playlist");
const status = document.getElementById("status");

const progress = document.getElementById("progress");
const progressContainer = document.querySelector(".progress-container");

const currentTimeEl = document.getElementById("current-time");
const durationEl = document.getElementById("duration");

const volume = document.getElementById("volume");

const visualizerBars = document.querySelectorAll(".visualizer span");

let songs = [];
let currentIndex = 0;
let isPlaying = false;

//
// SEARCH MUSIC (iTunes API)
//
async function searchMusic(query) {
    try {
        status.textContent = "Loading...";

        const url = `https://itunes.apple.com/search?term=${query}&media=music&limit=10`;

        const res = await fetch(url);
        const data = await res.json();

        songs = data.results;

        if (!songs.length) {
            status.textContent = "No results found 😢";
            playlist.innerHTML = "";
            return;
        }

        status.textContent = "Click a song to play 🎶";
        currentIndex = 0;

        renderPlaylist();
        loadSong(currentIndex);

    } catch (error) {
        console.error(error);
        status.textContent = "Error loading music ❌";
    }
}

//
// LOAD SONG
//
function loadSong(index) {
    const song = songs[index];

    title.textContent = song.trackName;
    artist.textContent = song.artistName;

    cover.src = song.artworkUrl100.replace("100x100", "300x300");
    audio.src = song.previewUrl;

    highlightActive();
}

//
// PLAY
//
function playSong() {
    isPlaying = true;
    audio.play();
    playBtn.innerHTML = '<i class="fa fa-pause"></i>';
    toggleVisualizer(true);
}

//
// PAUSE
//
function pauseSong() {
    isPlaying = false;
    audio.pause();
    playBtn.innerHTML = '<i class="fa fa-play"></i>';
    toggleVisualizer(false);
}

//
// TOGGLE PLAY
//
playBtn.addEventListener("click", () => {
    isPlaying ? pauseSong() : playSong();
});

//
// NEXT SONG
//
function nextSong() {
    currentIndex = (currentIndex + 1) % songs.length;
    loadSong(currentIndex);
    playSong();
}

//
// PREVIOUS SONG
//
function prevSong() {
    currentIndex = (currentIndex - 1 + songs.length) % songs.length;
    loadSong(currentIndex);
    playSong();
}

nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", prevSong);

//
// PROGRESS BAR (SAFE)
//
audio.addEventListener("timeupdate", () => {
    const { currentTime, duration } = audio;

    const percent = duration ? (currentTime / duration) * 100 : 0;
    progress.style.width = percent + "%";

    let min = Math.floor(currentTime / 60);
    let sec = Math.floor(currentTime % 60);
    if (sec < 10) sec = "0" + sec;

    currentTimeEl.textContent = `${min}:${sec}`;

    if (duration) {
        let dmin = Math.floor(duration / 60);
        let dsec = Math.floor(duration % 60);
        if (dsec < 10) dsec = "0" + dsec;

        durationEl.textContent = `${dmin}:${dsec}`;
    }
});

//
// SEEK SONG
//
progressContainer.addEventListener("click", (e) => {
    const width = progressContainer.clientWidth;
    const clickX = e.offsetX;

    audio.currentTime = (clickX / width) * audio.duration;
});

//
// VOLUME CONTROL
//
volume.addEventListener("input", () => {
    audio.volume = volume.value;
});

audio.volume = 1;

//
// RENDER PLAYLIST
//
function renderPlaylist() {
    playlist.innerHTML = "";

    songs.forEach((song, index) => {
        const li = document.createElement("li");

        li.textContent = `${song.trackName} - ${song.artistName}`;

        li.addEventListener("click", () => {
            currentIndex = index;
            loadSong(currentIndex);
            playSong();
        });

        playlist.appendChild(li);
    });

    highlightActive();
}

//
// ACTIVE SONG HIGHLIGHT
//
function highlightActive() {
    const items = playlist.querySelectorAll("li");

    items.forEach((item, index) => {
        item.classList.toggle("active", index === currentIndex);
    });
}

//
// SEARCH BUTTON
//
searchBtn.addEventListener("click", () => {
    const query = searchInput.value;

    if (query.trim()) {
        searchMusic(query);
    }
});

//
// ENTER KEY SUPPORT
//
searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        searchBtn.click();
    }
});

//
// AUTO NEXT SONG
//
audio.addEventListener("ended", nextSong);

//
// VISUALIZER CONTROL (WOW FEATURE)
//
function toggleVisualizer(active) {
    visualizerBars.forEach(bar => {
        bar.style.animationPlayState = active ? "running" : "paused";
    });
}