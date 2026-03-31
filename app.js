const BIOGRAPHY = `A promise runs through the room like a pulse: steady, devoted, impossible to shake loose. This is the language of staying, of loyalty spoken with complete conviction, of someone saying they will not disappear when the lights change or the mood turns uncertain. It is a vow to remain warm, present, and unmistakably sincere, carried on top of bright drums, glossy synths, and a rhythm that refuses to sit still. The voice at the center keeps circling the same emotional gravity: trust, reassurance, constancy, and a kind of dramatic commitment that is both earnest and playfully oversized. Every phrase pushes toward the same idea again and again, that love should feel reliable, that care should be obvious, that affection should arrive with momentum instead of hesitation. The sentiment builds into a loop of devotion, an anthem of reassurance dressed in pop exuberance, where every return of the melody feels like another promise made in public. What lingers is not only the hook but the attitude behind it: wholehearted, theatrical, direct, and strangely timeless. Even without quoting the original lines, the feeling is immediately recognizable, a swirl of affection, certainty, charm, and rhythm that turns emotional reassurance into spectacle.

The energy keeps widening with each pass. The mood is faithful, dramatic, and almost ceremonial in the way it repeats its devotion. Nothing in it is quiet or tentative. The beat keeps lifting the words forward, giving every reassurance a little more shine, every emotional promise a little more velocity, every declaration a little more scale. It does not whisper comfort; it delivers it in bright color, with a rhythm built to keep moving. That is part of why the song lasts. Its emotion is plainspoken, but its presentation is huge. It takes something intimate and lets it live in public, where it can loop, echo, and become collective.

The charm also comes from how seriously it commits to its own tone. It never undercuts the feeling. It leans into certainty, into romantic stubbornness, into the idea that affection can be energetic rather than fragile. The arrangement keeps the momentum high while the sentiment stays simple enough to feel universal. A listener does not need to study it to understand it; the feeling arrives instantly. Reliability, tenderness, insistence, return. Those ideas keep cycling with enough melody and motion to become unforgettable. The result is a pop performance that feels both sincere and oversized, a clean emotional idea amplified until it becomes iconic.

That same sense of return is what makes the whole thing feel almost architectural. The structure is built from reassurance. A phrase lands, circles back, lands again, and each repetition makes it stronger instead of weaker. The sound design gives it gloss, the rhythm gives it movement, and the performance gives it conviction. It is confident without feeling cold, playful without becoming distant, polished without losing its warmth. Everything about it points toward the same emotional destination: presence that does not waver, connection that does not drift, and a promise delivered with enough style to turn memory into ritual.

Over time, the song has become larger than its release era because that core emotion is so easy to recognize. The melody is catchy, but what really persists is the attitude. It is openhearted. It is committed. It is a little dramatic and fully aware that drama can be part of the pleasure. It fills the room with certainty. It turns affection into motion, reassurance into rhythm, and repetition into identity. Even detached from its exact words, the emotional shape stays obvious: a dance of constancy, charm, momentum, and theatrical sincerity. That is why the feeling can keep flowing across the screen, wrapping around the figure, still carrying the same bright insistence from one edge to the next.`;

const TITLE = "NEVER GONNA GIVE YOU UP";
const SUBTITLE = "By Rick Astley  -  February 6, 1966";
const ASCII_RAMP = " .:-=+*#%@";
const VIDEO_ZOOM = 1.68;
const VIDEO_PAN_X = 0.015;
const VIDEO_PAN_Y = -0.02;

const COLORS = {
  background: [0.055, 0.055, 0.055],
  text: "#d4d0c8",
  heading: "#e8e4da",
  muted: "#a09a8e",
  divider: "rgba(212, 208, 200, 0.3)",
  shadow: "rgba(0, 0, 0, 0.6)"
};

const glCanvas = document.getElementById("glCanvas");
const textCanvas = document.getElementById("textCanvas");
const playButton = document.getElementById("playBtn");
const muteButton = document.getElementById("muteBtn");
const sceneNav = document.getElementById("sceneNav");
const contactPanel = document.getElementById("contactPanel");

const textContext = textCanvas.getContext("2d");
const gl = glCanvas.getContext("webgl", {
  alpha: false,
  antialias: false,
  preserveDrawingBuffer: false
});

const video = document.createElement("video");
video.src = "./rick_tiny.mp4";
video.loop = true;
video.muted = true;
video.playsInline = true;
video.preload = "auto";

const audio = new Audio("./rick_audio_sm.m4a");
audio.loop = true;
audio.preload = "auto";

let glyphMetrics = { charWidth: 8, charHeight: 14 };
let overlayNeedsRedraw = true;
let mediaStarted = false;
let rowEdges = null;
let overlayTick = 0;
let isStarting = false;
let lastScrollTime = 0;

const offscreen = document.createElement("canvas");
const offscreenContext = offscreen.getContext("2d", { willReadFrequently: true });

const vertexShaderSource = `
  attribute vec2 a_position;
  varying vec2 v_uv;

  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const fragmentShaderSource = `
  precision mediump float;

  varying vec2 v_uv;
  uniform sampler2D u_video;
  uniform sampler2D u_glyphs;
  uniform vec2 u_resolution;
  uniform vec2 u_cellSize;
  uniform vec2 u_gridSize;
  uniform vec2 u_offset;
  uniform float u_zoom;
  uniform vec2 u_pan;
  uniform float u_numChars;
  uniform vec3 u_bg;

  void main() {
    vec2 px = vec2(v_uv.x, 1.0 - v_uv.y) * u_resolution;
    vec2 localPx = px - u_offset;
    vec2 cellIndex = floor(localPx / u_cellSize);
    vec2 cellFraction = fract(localPx / u_cellSize);

    if (
      cellIndex.x < 0.0 ||
      cellIndex.y < 0.0 ||
      cellIndex.x >= u_gridSize.x ||
      cellIndex.y >= u_gridSize.y
    ) {
      gl_FragColor = vec4(u_bg, 1.0);
      return;
    }

    vec2 videoUV = (cellIndex + 0.5) / u_gridSize;
    videoUV = ((videoUV - 0.5) / u_zoom) + 0.5 + u_pan;

    if (
      videoUV.x < 0.0 || videoUV.x > 1.0 ||
      videoUV.y < 0.0 || videoUV.y > 1.0
    ) {
      gl_FragColor = vec4(u_bg, 1.0);
      return;
    }

    vec4 videoColor = texture2D(u_video, videoUV);

    float greenThreshold = 0.176;
    if (
      videoColor.g > greenThreshold &&
      videoColor.g > videoColor.r * 1.15 &&
      videoColor.g > videoColor.b * 1.15
    ) {
      gl_FragColor = vec4(u_bg, 1.0);
      return;
    }

    float luminance = dot(videoColor.rgb, vec3(0.299, 0.587, 0.114));
    luminance = min(1.0, luminance * 1.8);
    float glyphIndex = floor(luminance * (u_numChars - 1.0));

    float atlasU = (glyphIndex + cellFraction.x) / u_numChars;
    float glyphAlpha = texture2D(u_glyphs, vec2(atlasU, cellFraction.y)).a;

    if (glyphIndex < 0.5 && glyphAlpha < 0.1) {
      gl_FragColor = vec4(u_bg, 1.0);
      return;
    }

    float bright = min(1.0, luminance * 1.8);
    vec3 tint = videoColor.rgb * 0.3 + vec3(bright * 0.47, bright * 0.39, bright * 0.55);
    vec3 color = mix(u_bg, tint, glyphAlpha);
    gl_FragColor = vec4(color, 1.0);
  }
`;

function createShader(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) || "Shader compilation failed.");
  }
  return shader;
}

function createProgram(vertexSource, fragmentSource) {
  const program = gl.createProgram();
  gl.attachShader(program, createShader(gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, createShader(gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || "Program linking failed.");
  }
  return program;
}

const program = createProgram(vertexShaderSource, fragmentShaderSource);
gl.useProgram(program);

const positionLocation = gl.getAttribLocation(program, "a_position");
const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
const cellSizeLocation = gl.getUniformLocation(program, "u_cellSize");
const gridSizeLocation = gl.getUniformLocation(program, "u_gridSize");
const offsetLocation = gl.getUniformLocation(program, "u_offset");
const zoomLocation = gl.getUniformLocation(program, "u_zoom");
const panLocation = gl.getUniformLocation(program, "u_pan");
const numCharsLocation = gl.getUniformLocation(program, "u_numChars");
const backgroundLocation = gl.getUniformLocation(program, "u_bg");
const videoLocation = gl.getUniformLocation(program, "u_video");
const glyphsLocation = gl.getUniformLocation(program, "u_glyphs");

const buffer = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
gl.bufferData(
  gl.ARRAY_BUFFER,
  new Float32Array([
    -1, -1,
     1, -1,
    -1,  1,
     1,  1
  ]),
  gl.STATIC_DRAW
);
gl.enableVertexAttribArray(positionLocation);
gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

function setupTexture(texture, unit) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
}

const videoTexture = gl.createTexture();
const glyphTexture = gl.createTexture();
setupTexture(videoTexture, 0);
setupTexture(glyphTexture, 1);
gl.uniform1i(videoLocation, 0);
gl.uniform1i(glyphsLocation, 1);
gl.uniform3f(backgroundLocation, ...COLORS.background);

function createGlyphAtlas() {
  const measureCanvas = document.createElement("canvas");
  const measureContext = measureCanvas.getContext("2d");
  measureContext.font = '12px "Courier New", monospace';
  const charWidth = Math.ceil(measureContext.measureText("@").width);
  const charHeight = 14;

  const atlas = document.createElement("canvas");
  atlas.width = charWidth * ASCII_RAMP.length;
  atlas.height = charHeight;

  const atlasContext = atlas.getContext("2d");
  atlasContext.font = '12px "Courier New", monospace';
  atlasContext.textBaseline = "top";
  atlasContext.fillStyle = "#ffffff";

  for (let index = 0; index < ASCII_RAMP.length; index += 1) {
    atlasContext.fillText(ASCII_RAMP[index], index * charWidth, 1);
  }

  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, glyphTexture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);

  glyphMetrics = { charWidth, charHeight };
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  glCanvas.width = Math.floor(window.innerWidth * dpr);
  glCanvas.height = Math.floor(window.innerHeight * dpr);
  textCanvas.width = Math.floor(window.innerWidth * dpr);
  textCanvas.height = Math.floor(window.innerHeight * dpr);
  glCanvas.style.width = `${window.innerWidth}px`;
  glCanvas.style.height = `${window.innerHeight}px`;
  textCanvas.style.width = `${window.innerWidth}px`;
  textCanvas.style.height = `${window.innerHeight}px`;
  textContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  gl.viewport(0, 0, glCanvas.width, glCanvas.height);
  createGlyphAtlas();
  overlayNeedsRedraw = true;
}

function computeRowEdges(displayWidth, displayHeight, offsetX) {
  const { charWidth, charHeight } = glyphMetrics;
  const columns = Math.ceil(displayWidth / charWidth);
  const rows = Math.ceil(displayHeight / charHeight);
  const sourceWidth = video.videoWidth / VIDEO_ZOOM;
  const sourceHeight = video.videoHeight / VIDEO_ZOOM;
  const sourceX = (video.videoWidth - sourceWidth) / 2 + (video.videoWidth * VIDEO_PAN_X);
  const sourceY = (video.videoHeight - sourceHeight) / 2 + (video.videoHeight * VIDEO_PAN_Y);

  if (offscreen.width !== columns || offscreen.height !== rows) {
    offscreen.width = columns;
    offscreen.height = rows;
  }

  offscreenContext.clearRect(0, 0, columns, rows);
  offscreenContext.drawImage(video, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, columns, rows);
  const image = offscreenContext.getImageData(0, 0, columns, rows).data;

  const left = new Int16Array(rows).fill(-1);
  const right = new Int16Array(rows).fill(-1);

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const index = (row * columns + column) * 4;
      const red = image[index];
      const green = image[index + 1];
      const blue = image[index + 2];

      if (green > 45 && green > red * 1.15 && green > blue * 1.15) continue;
      if (left[row] === -1) left[row] = column;
      right[row] = column + 1;
    }
  }

  return { left, right, rows, charWidth, charHeight, offsetX };
}

function layoutWords(text, font, maxWidth) {
  textContext.font = font;
  const words = text.split(/\s+/);
  const lines = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (!current || textContext.measureText(candidate).width <= maxWidth) current = candidate;
    else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawParagraphRow(state, x, y, width) {
  if (width < 90 || state.index >= state.lines.length) return;

  let line = state.lines[state.index];
  if (textContext.measureText(line).width <= width) {
    textContext.fillText(line, x, y);
    state.index += 1;
    return;
  }

  const words = line.split(" ");
  let fitted = "";
  let consumed = 0;
  for (const word of words) {
    const candidate = fitted ? `${fitted} ${word}` : word;
    if (!fitted || textContext.measureText(candidate).width <= width) {
      fitted = candidate;
      consumed += 1;
    } else break;
  }

  if (!fitted) return;
  textContext.fillText(fitted, x, y);
  state.lines[state.index] = words.slice(consumed).join(" ");
  if (!state.lines[state.index]) state.index += 1;
}

function drawBiographyFlow(state, startY, endY, lineHeight, margin, dropCapOffset, silhouette) {
  for (let y = startY; y < endY && state.index < state.lines.length; y += lineHeight) {
    const row = Math.max(0, Math.min(
      Math.max(0, silhouette.rows - 1),
      Math.floor(y / Math.max(1, silhouette.charHeight || 1))
    ));
    const hasSilhouette = silhouette.rows > 0 && silhouette.left[row] !== -1;

    let leftStart = margin;
    if (y < startY + lineHeight * 3) leftStart += dropCapOffset;

    const leftBoundary = hasSilhouette
      ? silhouette.offsetX + silhouette.left[row] * silhouette.charWidth - 16
      : window.innerWidth - margin;
    const leftWidth = Math.max(0, leftBoundary - leftStart);
    drawParagraphRow(state, leftStart, y, leftWidth);

    if (state.index >= state.lines.length || !hasSilhouette) continue;

    const rightStart = silhouette.offsetX + silhouette.right[row] * silhouette.charWidth + 22;
    const rightWidth = Math.max(0, window.innerWidth - margin - rightStart);
    drawParagraphRow(state, rightStart, y, rightWidth);
  }
}

function drawOverlay() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const isMobile = width < 700;
  const margin = 16;
  const lineHeight = isMobile ? 17 : 18;
  const contentWidth = width - margin * 2;

  textContext.clearRect(0, 0, width, height);
  textContext.textBaseline = "top";
  textContext.shadowColor = COLORS.shadow;
  textContext.shadowBlur = 3;
  textContext.shadowOffsetX = 1;
  textContext.shadowOffsetY = 1;

  const titleFont = `bold ${isMobile ? 18 : 38}px Georgia, "Palatino Linotype", Palatino, serif`;
  const titleLineGap = isMobile ? 20 : 40;
  textContext.font = titleFont;
  textContext.fillStyle = COLORS.heading;
  const titleLines = layoutWords(TITLE, titleFont, contentWidth);
  titleLines.forEach((line, index) => {
    textContext.fillText(line, margin, 14 + index * titleLineGap);
  });
  const titleBottom = 14 + titleLines.length * titleLineGap;

  textContext.strokeStyle = "rgba(208, 202, 190, 0.18)";
  textContext.lineWidth = 0.6;
  textContext.beginPath();
  textContext.moveTo(margin, titleBottom + (isMobile ? 2 : 4));
  textContext.lineTo(width - margin, titleBottom + (isMobile ? 2 : 4));
  textContext.stroke();

  const subtitleFont = `italic ${isMobile ? 11 : 14}px Georgia, "Palatino Linotype", Palatino, serif`;
  textContext.font = subtitleFont;
  textContext.fillStyle = COLORS.muted;
  const subtitleLines = layoutWords(SUBTITLE, subtitleFont, contentWidth);
  const subtitleTop = titleBottom + (isMobile ? 10 : 12);
  subtitleLines.forEach((line, index) => {
    textContext.fillText(line, margin, subtitleTop + index * (isMobile ? 14 : 18));
  });

  const subtitleBottom = subtitleTop + subtitleLines.length * (isMobile ? 14 : 18);
  textContext.beginPath();
  textContext.moveTo(margin, subtitleBottom + 8);
  textContext.lineTo(width - margin, subtitleBottom + 8);
  textContext.stroke();

  const bodyFont = `${isMobile ? 14 : 16}px Georgia, "Palatino Linotype", Palatino, serif`;
  textContext.font = bodyFont;
  textContext.fillStyle = COLORS.text;

  const firstLetter = BIOGRAPHY[0];
  textContext.font = `bold ${isMobile ? 54 : 68}px Georgia, "Palatino Linotype", Palatino, serif`;
  textContext.fillStyle = COLORS.heading;
  const bodyTop = subtitleBottom + 18;
  textContext.fillText(firstLetter, margin, bodyTop - 2);
  const dropCapOffset = Math.ceil(textContext.measureText(firstLetter).width) + 12;

  textContext.font = bodyFont;
  textContext.fillStyle = COLORS.text;
  const state = {
    lines: layoutWords(BIOGRAPHY.slice(1), bodyFont, isMobile ? 220 : 420),
    index: 0
  };
  const silhouette = rowEdges || {
    left: new Int16Array(0),
    right: new Int16Array(0),
    rows: 0,
    charWidth: glyphMetrics.charWidth,
    offsetX: 0,
    charHeight: glyphMetrics.charHeight
  };
  drawBiographyFlow(state, bodyTop, height - margin, lineHeight, margin, dropCapOffset, silhouette);
}

function updateVideoTexture() {
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, videoTexture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
}

function renderFrame(timestamp = 0) {
  if (!video.videoWidth) return;

  if (!lastScrollTime) lastScrollTime = timestamp;
  const delta = Math.min(32, timestamp - lastScrollTime || 16);
  lastScrollTime = timestamp;

  const displayHeight = window.innerHeight;
  const displayWidth = Math.round(displayHeight * (video.videoWidth / video.videoHeight));
  const offsetX = Math.round((window.innerWidth - displayWidth) / 2);
  const { charWidth, charHeight } = glyphMetrics;
  const columns = Math.ceil(displayWidth / charWidth);
  const rows = Math.ceil(displayHeight / charHeight);

  updateVideoTexture();
  gl.useProgram(program);
  gl.uniform2f(resolutionLocation, window.innerWidth, window.innerHeight);
  gl.uniform2f(cellSizeLocation, charWidth, charHeight);
  gl.uniform2f(gridSizeLocation, columns, rows);
  gl.uniform2f(offsetLocation, offsetX, 0);
  gl.uniform1f(zoomLocation, VIDEO_ZOOM);
  gl.uniform2f(panLocation, VIDEO_PAN_X, VIDEO_PAN_Y);
  gl.uniform1f(numCharsLocation, ASCII_RAMP.length);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  overlayTick += 1;
  if (overlayTick % 3 === 0 || overlayNeedsRedraw) {
    rowEdges = computeRowEdges(displayWidth, displayHeight, offsetX);
    drawOverlay();
    overlayNeedsRedraw = false;
  }
}

function scheduleNextFrame() {
  if (!mediaStarted) return;
  if (typeof video.requestVideoFrameCallback === "function") {
    video.requestVideoFrameCallback(animationLoop);
  } else {
    requestAnimationFrame(animationLoop);
  }
}

function animationLoop(timestamp) {
  if (!mediaStarted) return;
  renderFrame(timestamp);
  scheduleNextFrame();
}

function waitForReady(element) {
  if (element.readyState >= 3) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const ready = () => {
      cleanup();
      resolve();
    };
    const fail = () => {
      cleanup();
      reject(new Error("Media failed to load."));
    };
    const cleanup = () => {
      element.removeEventListener("canplay", ready);
      element.removeEventListener("loadeddata", ready);
      element.removeEventListener("error", fail);
    };
    element.addEventListener("canplay", ready, { once: true });
    element.addEventListener("loadeddata", ready, { once: true });
    element.addEventListener("error", fail, { once: true });
    element.load();
  });
}

async function startExperience() {
  if (isStarting || mediaStarted) return;
  isStarting = true;
  playButton.disabled = true;
  playButton.querySelector("span").textContent = "Loading...";
  video.currentTime = 0;
  audio.currentTime = 0;

  await Promise.all([waitForReady(video), waitForReady(audio)]);
  await video.play();
  await audio.play();

  mediaStarted = true;
  isStarting = false;
  playButton.style.display = "none";
  muteButton.style.display = "block";
  if (sceneNav) sceneNav.style.display = "none";
  if (contactPanel) contactPanel.style.display = "none";
  lastScrollTime = 0;
  drawOverlay();
  scheduleNextFrame();
}

playButton.addEventListener("click", () => {
  startExperience().catch((error) => {
    console.error(error);
    isStarting = false;
    playButton.disabled = false;
    playButton.querySelector("span").textContent = "Tap to begin";
  });
});

muteButton.addEventListener("click", () => {
  if (audio.paused) {
    audio.currentTime = video.currentTime;
    audio.play();
    muteButton.textContent = "♫";
  } else {
    audio.pause();
    muteButton.textContent = "♫̸";
  }
});

setInterval(() => {
  if (audio.paused || video.paused) return;
  if (Math.abs(video.currentTime - audio.currentTime) > 0.15) {
    video.currentTime = audio.currentTime;
  }
}, 500);

window.addEventListener("resize", () => {
  resize();
  if (!mediaStarted) drawOverlay();
  else {
    overlayNeedsRedraw = true;
    renderFrame();
  }
});

video.addEventListener("loadeddata", () => {
  resize();
  drawOverlay();
});

video.load();
audio.load();
resize();
drawOverlay();
