
/* SPLASH */
const splash = document.getElementById("splash");
const startBtn = document.getElementById("startBtn");
const editor = document.getElementById("editor");

setTimeout(() => startBtn.style.display = "block", 2000);

startBtn.onclick = () => {
    splash.style.display = "none";
    editor.style.display = "flex";
};

/* ACCORDION */
function togglePanel(id) {
    document.querySelectorAll(".tool-panel").forEach(p => {
        if (p.id !== id) p.style.display = "none";
    });
    const panel = document.getElementById(id);
    panel.style.display = panel.style.display === "block" ? "none" : "block";
}

/* VIDEO UPLOAD */
const uploadBtn = document.getElementById("uploadBtn");
const videoInput = document.getElementById("videoInput");
const videoPlayer = document.getElementById("videoPlayer");

uploadBtn.onclick = () => videoInput.click();
videoInput.onchange = () => {
    const file = videoInput.files[0];
    if (file) videoPlayer.src = URL.createObjectURL(file);
};

/* TEXT */
const overlay = document.getElementById("overlay");
const textInput = document.getElementById("textInput");
const textSize = document.getElementById("textSize");
const textColor = document.getElementById("textColor");
const textFont = document.getElementById("textFont");

const addTextBtn = document.getElementById("addTextBtn");
const updateTextBtn = document.getElementById("updateTextBtn");
const deleteTextBtn = document.getElementById("deleteTextBtn");

let selectedText = null;
let drag = false, ox = 0, oy = 0;

addTextBtn.onclick = () => {
    if (!textInput.value) return;
    const t = document.createElement("div");
    t.className = "text-box";
    t.innerText = textInput.value;
    t.style.left = "40px";
    t.style.top = "40px";
    t.style.fontSize = textSize.value + "px";
    t.style.color = textColor.value;
    t.style.fontFamily = textFont.value;

    overlay.appendChild(t);
    selectText(t);

    t.onmousedown = e => {
        selectText(t);
        drag = true;
        ox = e.offsetX;
        oy = e.offsetY;
    };
};

updateTextBtn.onclick = () => {
    if (selectedText) selectedText.innerText = textInput.value;
};

deleteTextBtn.onclick = () => {
    if (selectedText) {
        selectedText.remove();
        selectedText = null;
    }
};

function selectText(t) {
    document.querySelectorAll(".text-box").forEach(x => x.classList.remove("selected"));
    selectedText = t;
    t.classList.add("selected");
}

document.onmousemove = e => {
    if (!drag || !selectedText) return;
    const r = overlay.getBoundingClientRect();
    selectedText.style.left = e.clientX - r.left - ox + "px";
    selectedText.style.top = e.clientY - r.top - oy + "px";
};
document.onmouseup = () => drag = false;

textSize.oninput = () => selectedText && (selectedText.style.fontSize = textSize.value + "px");
textColor.oninput = () => selectedText && (selectedText.style.color = textColor.value);
textFont.onchange = () => selectedText && (selectedText.style.fontFamily = textFont.value);

/* VOICE RECORD */
const startRecBtn = document.getElementById("startRecBtn");
const stopRecBtn = document.getElementById("stopRecBtn");
const voicePlayer = document.getElementById("voicePlayer");
const voiceVolume = document.getElementById("voiceVolume");

let mediaRecorder;
let audioChunks = [];

startRecBtn.onclick = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];

    mediaRecorder.ondataavailable = e => audioChunks.push(e.data);
    mediaRecorder.onstop = () => {
        voicePlayer.src = URL.createObjectURL(new Blob(audioChunks));
        voicePlayer.volume = voiceVolume.value;
    };

    mediaRecorder.start();
    startRecBtn.disabled = true;
    stopRecBtn.disabled = false;
};

stopRecBtn.onclick = () => {
    mediaRecorder.stop();
    startRecBtn.disabled = false;
    stopRecBtn.disabled = true;
};

voiceVolume.oninput = () => voicePlayer.volume = voiceVolume.value;

/* MUSIC */
const addMusicBtn = document.getElementById("addMusicBtn");
const musicInput = document.getElementById("musicInput");
const musicPlayer = document.getElementById("musicPlayer");
const musicSeek = document.getElementById("musicSeek");
const musicVolume = document.getElementById("musicVolume");

addMusicBtn.onclick = () => musicInput.click();
musicInput.onchange = () => {
    const file = musicInput.files[0];
    if (!file) return;
    musicPlayer.src = URL.createObjectURL(file);
    musicPlayer.volume = musicVolume.value;
    musicPlayer.onloadedmetadata = () => {
        musicSeek.max = Math.floor(musicPlayer.duration);
    };
};

musicSeek.oninput = () => musicPlayer.currentTime = musicSeek.value;
musicPlayer.ontimeupdate = () => musicSeek.value = Math.floor(musicPlayer.currentTime);
musicVolume.oninput = () => musicPlayer.volume = musicVolume.value;

/* EXPORT */
/* ============ REAL EXPORT (TEST VERSION) ============ */
document.getElementById("exportBtn").onclick = async () => {

    if (!videoInput.files[0]) {
        alert("Please upload a video first");
        return;
    }

    if (!window.FFmpeg) {
        alert("FFmpeg not loaded!");
        return;
    }

    const { createFFmpeg, fetchFile } = FFmpeg;
    const ffmpeg = createFFmpeg({ log: true });

    alert("Export started. Please wait...");

    if (!ffmpeg.isLoaded()) {
        await ffmpeg.load();
    }

    ffmpeg.FS(
        "writeFile",
        "input.mp4",
        await fetchFile(videoInput.files[0])
    );

    await ffmpeg.run(
        "-i", "input.mp4",
        "-c", "copy",
        "output.mp4"
    );

    const data = ffmpeg.FS("readFile", "output.mp4");

    const url = URL.createObjectURL(
        new Blob([data.buffer], { type: "video/mp4" })
    );

    const a = document.createElement("a");
    a.href = url;
    a.download = "INONE_STUDIO_EXPORT.mp4";
    a.click();

    alert("EXPORT DONE ✅");
};

/* ================= PERFECT AUDIO SYNC ================= */

function syncAudio() {
    // Sync time
    if (!isNaN(videoPlayer.currentTime)) {
        if (!voicePlayer.paused)
            voicePlayer.currentTime = videoPlayer.currentTime;
        if (!musicPlayer.paused)
            musicPlayer.currentTime = videoPlayer.currentTime;
    }
}

/* PLAY */
videoPlayer.addEventListener("play", async () => {
    try {
        if (voicePlayer.src) {
            voicePlayer.currentTime = videoPlayer.currentTime;
            await voicePlayer.play();
        }
        if (musicPlayer.src) {
            musicPlayer.currentTime = videoPlayer.currentTime;
            await musicPlayer.play();
        }
    } catch (e) {
        console.log("Audio play blocked until user interaction");
    }
});

/* PAUSE */
videoPlayer.addEventListener("pause", () => {
    if (!voicePlayer.paused) voicePlayer.pause();
    if (!musicPlayer.paused) musicPlayer.pause();
});

/* SEEK */
videoPlayer.addEventListener("seeking", () => {
    if (voicePlayer.src)
        voicePlayer.currentTime = videoPlayer.currentTime;
    if (musicPlayer.src)
        musicPlayer.currentTime = videoPlayer.currentTime;
});

/* STOP WHEN VIDEO ENDS */
videoPlayer.addEventListener("ended", () => {
    if (voicePlayer.src) {
        voicePlayer.pause();
        voicePlayer.currentTime = 0;
    }
    if (musicPlayer.src) {
        musicPlayer.pause();
        musicPlayer.currentTime = 0;
    }
});

/* ================= IMAGE FEATURE ================= */

const addImageBtn = document.getElementById("addImageBtn");
const imageInput = document.getElementById("imageInput");
const imageSize = document.getElementById("imageSize");
const deleteImageBtn = document.getElementById("deleteImageBtn");

let selectedImage = null;

/* Upload Image */
addImageBtn.onclick = () => imageInput.click();

imageInput.onchange = () => {
    const file = imageInput.files[0];
    if (!file) return;

    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    img.className = "image-box";
    img.style.left = "50px";
    img.style.top = "50px";
    img.style.width = imageSize.value + "px";

    overlay.appendChild(img);
    selectImage(img);

    img.onmousedown = e => {
        selectImage(img);
        drag = true;
        ox = e.offsetX;
        oy = e.offsetY;
    };
};

/* Select Image */
function selectImage(img) {
    document.querySelectorAll(".image-box").forEach(i => i.classList.remove("selected"));
    document.querySelectorAll(".text-box").forEach(t => t.classList.remove("selected"));

    selectedImage = img;
    selectedText = null;
    img.classList.add("selected");
}

/* Resize Image */
imageSize.oninput = () => {
    if (selectedImage)
        selectedImage.style.width = imageSize.value + "px";
};

/* Delete Image */
deleteImageBtn.onclick = () => {
    if (selectedImage) {
        selectedImage.remove();
        selectedImage = null;
    }
};
