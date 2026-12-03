(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const boot = $("#bootScreen"), app = $("#appShell");
  const UPTIME_KEY = "defaltNetworkStartedAt";

let startedAt = Number(localStorage.getItem(UPTIME_KEY));

if (!Number.isFinite(startedAt) || startedAt <= 0) {
  startedAt = Date.now();
  localStorage.setItem(UPTIME_KEY, String(startedAt));
}
  let soundOn = false, audioContext = null;

  window.setTimeout(() => {
    $("#bootStatus").textContent = "LOCAL CORE ONLINE";
    window.setTimeout(() => { boot.classList.add("done"); app.classList.add("ready"); }, 350);
  }, 1450);

  const updateClock = () => {
    const d = new Date();
    $("#clock").textContent = [d.getHours(),d.getMinutes(),d.getSeconds()].map(v=>String(v).padStart(2,"0")).join(":");
   const sec = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));

const hours = Math.floor(sec / 3600);
const minutes = Math.floor((sec % 3600) / 60);
const seconds = sec % 60;

$("#uptime").textContent = [hours, minutes, seconds]
  .map(value => String(value).padStart(2, "0"))
  .join(":");
  };
  updateClock(); setInterval(updateClock,1000); $("#year").textContent = new Date().getFullYear();

  function beep(freq=520, duration=.045) {
    if (!soundOn) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      const osc=audioContext.createOscillator(), gain=audioContext.createGain();
      osc.type="square"; osc.frequency.value=freq; gain.gain.setValueAtTime(.025,audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);
      osc.connect(gain); gain.connect(audioContext.destination); osc.start(); osc.stop(audioContext.currentTime+duration);
    } catch(e) {}
  }
  $("#soundToggle").addEventListener("click", e => {
    soundOn=!soundOn; e.currentTarget.classList.toggle("active",soundOn); e.currentTarget.textContent=soundOn?"♫":"♪"; beep(660);
  });

  const names={overview:"OVERVIEW",network:"NETWORK CONTROL",terminal:"LOCAL TERMINAL",dj:"DJ INTERFACE",identity:"IDENTITY FILE",blackroom:"BLACK ROOM",callme:"TALK TO ME" };
  function showView(name) {
    if(!names[name]) return;
    $$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));
    $$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
    $("#crumbCurrent").textContent=names[name]; window.scrollTo({top:0,behavior:"smooth"}); beep(420,.035);
  }
  $$(".nav-link").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
  $$("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));

  const nodes=[["NODE_01","ACTIVE"],["NODE_02","ACTIVE"],["NODE_03","IDLE"],["NODE_04","ACTIVE"],["NODE_05","IDLE"],["NODE_06","ACTIVE"]];
  function renderNodes(){
    $("#nodeList").innerHTML=nodes.map(([name,state])=>`<div class="node-row"><div><b>${name}</b><br><small>LOCAL RELAY UNIT</small></div><span class="node-state ${state==="IDLE"?"idle":""}">● ${state}</span></div>`).join("");
  }
  renderNodes();
  $("#refreshNodes").addEventListener("click",()=>{
    nodes.forEach(n=>n[1]=Math.random()>.35?"ACTIVE":"IDLE"); renderNodes();
    $("#nodeCount").textContent=String(20+Math.floor(Math.random()*9));
    addActivity("NODE STATUS REFRESHED","Local topology simulation updated","NET"); beep(720,.08);
  });

  function addActivity(title,desc,tag){
    const time=new Date().toTimeString().slice(0,8);
    const item=document.createElement("div"); item.className="activity-item";
    const t=document.createElement("span");t.className="activity-time";t.textContent=time;
    const dot=document.createElement("i");dot.className="activity-dot";
    const content=document.createElement("div");const b=document.createElement("b");b.textContent=title;const sm=document.createElement("small");sm.textContent=desc;content.append(b,sm);
    const badge=document.createElement("span");badge.className="event-tag";badge.textContent=tag;
    item.append(t,dot,content,badge);$("#activityList").prepend(item);
    while($("#activityList").children.length>5) $("#activityList").lastElementChild.remove();
  }

  const output = $("#terminalOutput");

const TERMINAL_KEY = "defaltNetworkTerminalHistory";

let terminalHistory = [];

try {
  const saved = JSON.parse(
    localStorage.getItem(TERMINAL_KEY) || "[]"
  );

  if (Array.isArray(saved)) {
    terminalHistory = saved.slice(-200);
  }
} catch (error) {
  terminalHistory = [];
}

function saveTerminal() {
  try {
    localStorage.setItem(
      TERMINAL_KEY,
      JSON.stringify(terminalHistory.slice(-200))
    );
  } catch (error) {
    console.warn("Terminal history could not be saved.");
  }
}

function renderTerminal() {
  output.innerHTML = "";

  terminalHistory.forEach(entry => {
    const p = document.createElement("p");

    p.textContent = entry.text;

    if (entry.cls) {
      p.className = entry.cls;
    }

    output.appendChild(p);
  });
	output.scrollTop = output.scrollHeight;
}

function line(text, cls = "") {
  terminalHistory.push({
    text: String(text),
    cls: String(cls)
  });

  terminalHistory = terminalHistory.slice(-200);

  saveTerminal();
  renderTerminal();
}

renderTerminal();

function runCommand(raw) {
  const cmd = raw.trim().toLowerCase();

  if (!cmd) return;

  line("guest@defalt:~$ " + raw, "terminal-muted");

  const responses = {
    help: [
      "AVAILABLE LOCAL COMMANDS:",
      "help       — show this list",
      "status     — display simulated system status",
      "whoami     — show current session identity",
      "scan       — run a harmless local demo scan",
      "date       — show local date and time",
      "clear      — clear terminal output"
    ],

    status: [
      "SYSTEM: DEFALT OS v1.1.9",
      "CORE: ONLINE",
      "NETWORK: LOCAL SIMULATION",
      "EXTERNAL CONNECTIONS: NONE",
      "THREAT LEVEL: LOW"
    ],

    whoami: [
      "USER: GUEST",
      "ROLE: OBSERVER",
      "ACCESS: LIMITED DEMO SESSION"
    ],

    scan: [
      "Starting local demo scan...",
      "Checking interface modules: 6 / 6",
      "Checking simulated nodes: 24 / 24",
      "No external hosts contacted.",
      "SCAN COMPLETE — NO ACTION REQUIRED"
    ],

    date: [new Date().toString()]
  };
	if (cmd === "clear") {
    terminalHistory = [];
    saveTerminal();
    renderTerminal();
    return;
  }

  if (responses[cmd]) {
    responses[cmd].forEach((response, index) => {
      line(response, index === 0 ? "terminal-muted" : "");
    });
  } else {
    line(
      "Command not found. Type 'help' to see available commands.",
      "terminal-muted"
    );
  }

  if (cmd === "scan") {
    addActivity(
      "LOCAL DEMO SCAN COMPLETE",
      "No external systems contacted",
      "TERM"
    );
  }

  beep(500, .03);
}
	
	
  $("#terminalForm").addEventListener("submit",e=>{e.preventDefault();const input=$("#terminalInput");runCommand(input.value);input.value="";});
  $$("[data-command]").forEach(b=>b.addEventListener("click",()=>{showView("terminal");runCommand(b.dataset.command);}));

  const backgroundMusic = $("#backgroundMusic");
  const backgroundToggle = $("#backgroundToggle");
  const backgroundVolume = $("#backgroundVolume");
  const backgroundVolumeValue = $("#backgroundVolumeValue");
  let backgroundMusicEnabled = true;
  let backgroundMusicStarted = false;

  function audioIsPlaying() {
    const djAudio = [$("#audioA"), $("#audioB")];
    return djAudio.some(a => a && !a.paused && !a.ended);
  }

  function updateBackgroundToggle() {
    if (!backgroundToggle) return;
    backgroundToggle.textContent = backgroundMusicEnabled ? "Ⅱ" : "▶";
    backgroundToggle.setAttribute("aria-pressed", String(backgroundMusicEnabled));
    backgroundToggle.setAttribute("aria-label",
      backgroundMusicEnabled ? "Turn background music off" : "Turn background music on");
  }

  async function startBackgroundMusic() {
    if (!backgroundMusicEnabled || audioIsPlaying()) return;
    try {
      await backgroundMusic.play();
      backgroundMusicStarted = true;
    } catch (e) {
 
    }
  }

  document.addEventListener("pointerdown", (event) => {
    if (event.target.closest("#backgroundToggle")) return;
    startBackgroundMusic();
  });
  document.addEventListener("keydown", startBackgroundMusic);

  backgroundToggle.addEventListener("click", async () => {
    backgroundMusicEnabled = !backgroundMusicEnabled;
    updateBackgroundToggle();
    if (!backgroundMusicEnabled) {
      backgroundMusic.pause();
      $("#backgroundMusicStatus").textContent = "BACKGROUND MUSIC PAUSED";
    } else if (!audioIsPlaying()) {
      await startBackgroundMusic();
      $("#backgroundMusicStatus").textContent = "BACKGROUND MUSIC ENABLED";
    }
  });

  backgroundVolume.addEventListener("input", () => {
    backgroundMusic.volume = Number(backgroundVolume.value);
    backgroundVolumeValue.textContent = Math.round(backgroundMusic.volume * 100) + "%";
  });

  backgroundMusic.volume = Number(backgroundVolume.value);
  updateBackgroundToggle();
  backgroundMusic.addEventListener("play", () => {
    const status = $("#backgroundMusicStatus");
    if (status && backgroundMusicEnabled) status.textContent = "BACKGROUND MUSIC PLAYING";
  });
  backgroundMusic.addEventListener("pause", () => {
    const status = $("#backgroundMusicStatus");
    if (status && backgroundMusicEnabled && !audioIsPlaying()) status.textContent = "BACKGROUND MUSIC PAUSED";
  });

  const backgroundAudioSync = () => {
    const anyDeckPlaying = [$("#audioA"), $("#audioB")].some(a => a && !a.paused && !a.ended);
    if (anyDeckPlaying) {
      backgroundMusic.pause();
      const status=$("#backgroundMusicStatus");
      if(status) status.textContent="AUTO-PAUSED // DJ DECK ACTIVE";
    } else if (backgroundMusicEnabled && backgroundMusic.paused) {
      backgroundMusic.play().then(()=>{backgroundMusicStarted=true;}).catch(()=>{});
    }
  };

  
const DJ_HISTORY_KEY = "defaltNetworkDJHistory";

let deckHistory = [];

try {
  const savedHistory = JSON.parse(
    localStorage.getItem(DJ_HISTORY_KEY) || "[]"
  );

  if (Array.isArray(savedHistory)) {
    deckHistory = savedHistory
      .filter(item =>
        item &&
        typeof item.name === "string" &&
        typeof item.deck === "string"
      )
      .slice(0, 8);
  }
} catch (error) {
  deckHistory = [];
}

function saveDJHistory() {
  try {
    localStorage.setItem(
      DJ_HISTORY_KEY,
      JSON.stringify(deckHistory)
    );
  } catch (error) {
    console.warn("DJ history could not be saved.");
  }
}

function renderDJHistory() {
  const list = $("#trackHistory");

  list.innerHTML = "";

  if (!deckHistory.length) {
    list.innerHTML = "<li>NO TRACKS LOADED</li>";
    return;
  }

  deckHistory.forEach(track => {
    const li = document.createElement("li");

    li.textContent =
      "DECK " + track.deck + " — " + track.name;

    list.appendChild(li);
  });
}

renderDJHistory();

let djAudioContext = null;
let djGraph = null;

const deckConfig = [
  {
    key: "A",
    audio: $("#audioA"),
    file: $("#fileA"),
    play: $("#playA"),
    stop: $("#stopA"),
    cue: $("#cueA"),
    seek: $("#seekA"),
    volume: $("#volumeA"),
    volumeValue: $("#volumeAValue"),
    pitch: $("#pitchA"),
    pitchValue: $("#pitchAValue"),
    loop: $("#loopA"),
    name: $("#trackNameA"),
    time: $("#trackTimeA"),
    table: $("#turntableA"),
    state: $("#deckAState"),
    wave: $("#waveformA")
  },
  {
    key: "B",
    audio: $("#audioB"),
    file: $("#fileB"),
    play: $("#playB"),
    stop: $("#stopB"),
    cue: $("#cueB"),
    seek: $("#seekB"),
    volume: $("#volumeB"),
    volumeValue: $("#volumeBValue"),
    pitch: $("#pitchB"),
    pitchValue: $("#pitchBValue"),
    loop: $("#loopB"),
    name: $("#trackNameB"),
    time: $("#trackTimeB"),
    table: $("#turntableB"),
    state: $("#deckBState"),
    wave: $("#waveformB")
  }
];

const fmtTime = seconds => {
  if (!Number.isFinite(seconds)) return "00:00";

  return String(Math.floor(seconds / 60)).padStart(2, "0")
    + ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0");
};

/* CREATE REAL AUDIO ENGINE */

function ensureDjAudioGraph() {
  if (djGraph) return djGraph;

  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    throw new Error("Web Audio API is not supported");
  }

  djAudioContext = new AudioContextClass();

  const bassBoost = djAudioContext.createBiquadFilter();
  bassBoost.type = "lowshelf";
  bassBoost.frequency.value = 120;
  bassBoost.gain.value = 0;

  const low = djAudioContext.createBiquadFilter();
  low.type = "lowshelf";
  low.frequency.value = 200;

  const mid = djAudioContext.createBiquadFilter();
  mid.type = "peaking";
  mid.frequency.value = 1000;
  mid.Q.value = 1;

  const high = djAudioContext.createBiquadFilter();
  high.type = "highshelf";
  high.frequency.value = 4000;

  const master = djAudioContext.createGain();

  bassBoost.connect(low);
  low.connect(mid);
  mid.connect(high);
  high.connect(master);
  master.connect(djAudioContext.destination);

  const channels = deckConfig.map(deck => {
    const source =
      djAudioContext.createMediaElementSource(deck.audio);

    const deckGain = djAudioContext.createGain();
    const crossGain = djAudioContext.createGain();

    source.connect(deckGain);
    deckGain.connect(crossGain);
    crossGain.connect(bassBoost);

    deck.audio.volume = 1;

    return { deckGain, crossGain };
  });

  djGraph = {
    bassBoost,
    low,
    mid,
    high,
    master,
    channels
  };

  applyCrossfader();
  applyEqualizer();
  applyBassBoost();
  applyMasterVolume();

  return djGraph;
}
function applyEqualizer() {
    if (!djGraph || !djAudioContext) return;

    const eqControls = [
        { id: "eqLow", filter: djGraph.low },
        { id: "eqMid", filter: djGraph.mid },
        { id: "eqHigh", filter: djGraph.high }
    ];

    eqControls.forEach(item => {
        const input = document.getElementById(item.id);

        if (!input || !item.filter) return;

        let value = Number(input.value);

        if (!Number.isFinite(value)) value = 50;

        value = Math.max(0, Math.min(100, value));

        const gain = ((value - 50) / 50) * 12;

        item.filter.gain.setTargetAtTime(
            gain,
            djAudioContext.currentTime,
            0.05
        );

        const display = document.getElementById(
            item.id + "Value"
        );

        if (display) {
            display.textContent = Math.round(gain) + " dB";
        }
    });
}

function applyBassBoost() {
  const slider = $("#bassBoost");
  const valueDisplay = $("#bassBoostValue");

  if (!slider) return;

  let value = Number(slider.value);

  if (!Number.isFinite(value)) value = 0;

  value = Math.max(0, Math.min(100, value));

  if (valueDisplay) {
    valueDisplay.textContent = value + "%";
  }

  if (!djGraph || !djAudioContext) return;

  const boostDB = (value / 100) * 12;

  djGraph.bassBoost.gain.setTargetAtTime(
    boostDB,
    djAudioContext.currentTime,
    0.05
  );
}

function applyMasterVolume() {
  const slider = $("#masterVolume");
  if (!slider) return;

  const value = Number(slider.value);

  $("#masterVolumeValue").textContent =
    Math.round(value * 100) + "%";

  if (djGraph) {
    djGraph.master.gain.setTargetAtTime(
      value,
      djAudioContext.currentTime,
      0.015
    );
  }
}

if ($("#masterVolume")) {
  $("#masterVolume").addEventListener(
    "input",
    applyMasterVolume
  );
}
/* EQ AND BASS BOOST LISTENERS */

["eqLow", "eqMid", "eqHigh"].forEach(id => {
  const slider = document.getElementById(id);

  if (slider) {
    slider.addEventListener("input", applyEqualizer);
  }
});

const bassSlider = document.getElementById("bassBoost");

if (bassSlider) {
  bassSlider.addEventListener("input", applyBassBoost);
}
/* CROSSFADER */

function applyCrossfader() {
  const position =
    Number($("#crossfader").value) / 100;

  const gainA = Math.cos(position * Math.PI / 2);
  const gainB = Math.sin(position * Math.PI / 2);

  const gains = [gainA, gainB];

  deckConfig.forEach((deck, index) => {
    const volume = Number(deck.volume.value);

    deck.volumeValue.textContent =
      Math.round(volume * 100) + "%";

    if (djGraph) {
      const channel = djGraph.channels[index];

      channel.deckGain.gain.setTargetAtTime(
        volume,
        djAudioContext.currentTime,
        0.015
      );

      channel.crossGain.gain.setTargetAtTime(
        gains[index],
        djAudioContext.currentTime,
        0.015
      );
    } else {
      deck.audio.volume = volume * gains[index];
    }
  });
}

$("#crossfader").addEventListener(
  "input",
  applyCrossfader
);

/* DECK CONTROLS */

deckConfig.forEach(deck => {

  for (let i = 0; i < 54; i++) {
    const bar = document.createElement("i");

    bar.style.height =
      (12 + Math.abs(Math.sin(
        (i + 1) * (deck.key === "A" ? 2.31 : 1.87)
      )) * 82) + "%";

    deck.wave.append(bar);
  }

  deck.audio.volume = Number(deck.volume.value);

  deck.file.addEventListener("change", event => {
    const file = event.target.files &&
      event.target.files[0];

    if (!file) return;

    if (deck.audio.dataset.objectUrl) {
      URL.revokeObjectURL(deck.audio.dataset.objectUrl);
    }

    const objectUrl = URL.createObjectURL(file);

    deck.audio.dataset.objectUrl = objectUrl;
    deck.audio.src = objectUrl;
    deck.audio.load();

    deck.name.textContent = file.name.toUpperCase();
    deck.state.textContent = "LOADED";

  deckHistory.unshift({
  deck: deck.key,
  name: file.name
});

deckHistory = deckHistory.slice(0, 8);

saveDJHistory();
renderDJHistory();

    addActivity(
      "AUDIO TRACK LOADED",
      "Deck " + deck.key + ": " + file.name,
      "DJ"
    );
  });

  deck.play.addEventListener("click", async () => {
    if (!deck.audio.src) {
      deck.name.textContent =
        "LOAD A LOCAL AUDIO FILE FIRST";
      return;
    }

    if (deck.audio.paused) {
      try {
        ensureDjAudioGraph();

        if (djAudioContext.state === "suspended") {
          await djAudioContext.resume();
        }

        await deck.audio.play();
      } catch (error) {
        deck.name.textContent =
          "AUDIO ENGINE ERROR";
        console.error(error);
      }
    } else {
      deck.audio.pause();
    }
  });

  deck.stop.addEventListener("click", () => {
    deck.audio.pause();
    deck.audio.currentTime = 0;
    updateDeck(deck);
  });

  deck.cue.addEventListener("click", () => {
    if (deck.audio.src) {
      deck.audio.currentTime = 0;
      updateDeck(deck);
      deck.state.textContent = "CUE SET";
    }
  });

  deck.seek.addEventListener("input", () => {
    if (deck.audio.duration) {
      deck.audio.currentTime =
        (Number(deck.seek.value) / 100) *
        deck.audio.duration;
    }
  });

  deck.volume.addEventListener("input", applyCrossfader);

  /* PITCH / SPEED */

  if (deck.pitch) {
    deck.pitch.addEventListener("input", () => {
      const speed = Number(deck.pitch.value);

      deck.audio.playbackRate = speed;

      if (deck.pitchValue) {
        deck.pitchValue.textContent =
          Math.round(speed * 100) + "%";
      }
    });
  }

  /* LOOP */

  if (deck.loop) {
    deck.loop.addEventListener("click", () => {
      deck.audio.loop = !deck.audio.loop;

      deck.loop.textContent =
        deck.audio.loop ? "LOOP: ON" : "LOOP: OFF";

      deck.loop.classList.toggle(
        "active",
        deck.audio.loop
      );
    });
  }

  deck.audio.addEventListener("play", () => {
    deck.play.textContent = "Ⅱ";
    deck.table.classList.add("playing");
    deck.state.textContent = "PLAYING";
    backgroundMusic.pause();
  });

  deck.audio.addEventListener("pause", () => {
    deck.play.textContent = "▶";
    deck.table.classList.remove("playing");

    if (!deck.audio.ended) {
      deck.state.textContent =
        deck.audio.currentTime > 0 ? "PAUSED" : "READY";
    }

    backgroundAudioSync();
  });

  deck.audio.addEventListener("ended", () => {
    deck.play.textContent = "▶";
    deck.table.classList.remove("playing");
    deck.state.textContent = "ENDED";
    backgroundAudioSync();
  });

  deck.audio.addEventListener("timeupdate", () => {
    updateDeck(deck);
  });

  deck.audio.addEventListener("loadedmetadata", () => {
    updateDeck(deck);
  });
});

/* UPDATE TRACK DISPLAY */

function updateDeck(deck) {
  const duration = deck.audio.duration || 0;

  deck.time.textContent =
    fmtTime(deck.audio.currentTime) +
    " / " +
    fmtTime(duration);

  deck.seek.value = duration
    ? (deck.audio.currentTime / duration) * 100
    : 0;
}

/* AUTO MIX */

let autoMixEnabled = false;
let autoMixTimer = null;

$("#autoMix").addEventListener("click", () => {
  autoMixEnabled = !autoMixEnabled;

  $("#autoMix").textContent = autoMixEnabled
    ? "Ⅱ AUTO MIX: ON"
    : "▶ AUTO MIX: OFF";

  $("#autoMixStatus").textContent = autoMixEnabled
    ? "AUTO MIX ARMED — DECK B WILL FADE IN NEAR THE END"
    : "AUTO MIX DISABLED";

  if (!autoMixEnabled && autoMixTimer) {
    clearInterval(autoMixTimer);
    autoMixTimer = null;
  }

  if (autoMixEnabled) {
    autoMixTimer = setInterval(() => {
      const a = deckConfig[0].audio;
      const b = deckConfig[1].audio;

      if (
        a.src &&
        b.src &&
        !a.paused &&
        a.duration &&
        a.currentTime >= a.duration - 12
      ) {
        if (b.paused) {
          ensureDjAudioGraph();

          if (djAudioContext.state === "suspended") {
            djAudioContext.resume();
          }

          b.play().catch(() => {});
        }

        const progress = Math.min(
          100,
          Math.max(
            0,
            ((a.currentTime - (a.duration - 12)) / 12) * 100
          )
        );

        $("#crossfader").value = progress;
        applyCrossfader();

        $("#autoMixStatus").textContent =
          "CROSSFADE IN PROGRESS // " +
          Math.round(progress) + "%";

        if (progress >= 100) {
          autoMixEnabled = false;
          $("#autoMix").textContent = "▶ AUTO MIX: OFF";
          $("#autoMixStatus").textContent = "MIX COMPLETE";

          clearInterval(autoMixTimer);
          autoMixTimer = null;
        }
      }
    }, 250);
  }
});

applyCrossfader();



  $("#accessForm").addEventListener("submit",e=>{
    e.preventDefault();
    const val=$("#accessCode").value.trim().toLowerCase();
    if(val==="defalt"){
      $(".blackroom-lock").classList.add("hidden");
      $("#accessMessage").textContent="";
      $("#blackroomContent").classList.remove("hidden");
      addActivity("BLACK ROOM OPENED","Local easter egg archive unlocked","FILE");
      beep(880,.12);
    } else {
      $("#accessMessage").textContent="ACCESS DENIED — TRY AGAIN";
      beep(180,.1);
    }
  });
  const archiveRecords = {
    signal: '<b>FILE_000 — THE SIGNAL</b><p>Every system has a rhythm. Every rhythm leaves a trace. The trick is knowing which sound matters.</p><span>END OF FILE</span>',
    audio: '<b>FILE_014 — AUDIO ARCHIVE</b><p>Frequency is identity. The DJ booth is a broadcast point; every track leaves a signature in the noise.<br>You know twoplustwoisfive😏.    </p><span>END OF FILE</span>',
    visual: '<b>FILE_027 — VISUAL RECORDS</b><p>MASK / SIGNAL MARK / FINAL TRANSMISSION</p><div class="archive-image-grid"><img src="assets/defalt3.jpg" alt="Archived Defalt image"><img src="assets/Defalt4.jpg" alt="Archived Defalt image"><img src="assets/Defalt5.jpg" alt="Archived Defalt image"><img src="assets/defalt6.jpg" alt="Archived Defalt image"><img src="assets/defalt7.jpg" alt="Archived Defalt image"><img src="assets/Defalt8.jpg" alt="Archived Defalt image"><img src="assets/defalt9.jpg" alt="Archived Defalt image"></div><span>END OF FILE</span>',
    logs: '<b>FILE_404 — SYSTEM LOGS</b><p>Local session events are recorded here while this page remains open.</p><span>END OF FILE</span>'
  };
  $$("[data-record]").forEach(button=>button.addEventListener("click",()=>{
    $$("[data-record]").forEach(item=>item.classList.toggle("active",item===button));
    const key=button.dataset.record;
    if(key==="logs"){
      const entries=$$("#activityList .activity-item").slice(0,5).map(el=>"<li>"+el.innerText.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))+"</li>").join("");
      $("#archiveDetail").innerHTML=archiveRecords.logs.replace('<span>END OF FILE</span>', (entries?'<ul class="archive-log-list">'+entries+'</ul>':'<p>No session events recorded.</p>')+'<span>END OF FILE</span>');
    } else $("#archiveDetail").innerHTML=archiveRecords[key];
  }));
  $("#transmissionForm").addEventListener("submit",e=>{
    e.preventDefault();
    const phrase=$("#transmissionPhrase").value.trim().toLowerCase().replace(/\s+/g,"");
    $("#transmissionMessage").textContent=phrase==="twoplustwoisfive"?"TRANSMISSION DECODED: THE MUSIC IS THE MESSAGE. — D.":"DECODING FAILED — UNKNOWN PHRASE";
  });
  $("#lockRoom").addEventListener("click",()=>{
    $("#blackroomContent").classList.add("hidden");$("#accessForm").closest(".blackroom-lock").classList.remove("hidden");$("#accessCode").value="";$("#accessMessage").textContent="ARCHIVE LOCKED";$("#transmissionPhrase").value="";$("#transmissionMessage").textContent="";beep(300,.06);
  });
})();










