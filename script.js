
/* =====================================
   FSM SIMULATOR
   DFA & NFA DEFINITION ENGINE
===================================== */

// Menyimpan definisi mesin
let machineDefinition = null;


/* =====================================
   HELPER FUNCTION
===================================== */

// Mengubah teks menjadi array
function parseList(value) {
    return value
        .split(",")
        .map(item => item.trim())
        .filter(item => item !== "");
}


// Menampilkan pesan error
function showError(message) {
    const result = document.getElementById("result");

    result.className = "result-box rejected";
    result.textContent = "ERROR: " + message;
}


// Menampilkan pesan informasi
function showMessage(message) {
    const result = document.getElementById("result");

    result.className = "result-box";
    result.textContent = message;
}


/* =====================================
   MEMBACA DEFINISI MESIN
===================================== */

function readMachineDefinition() {

    const type = document.getElementById("machineType").value;

    const states = parseList(
        document.getElementById("states").value
    );

    const alphabet = parseList(
        document.getElementById("alphabet").value
    );

    const initialState =
        document.getElementById("initialState").value.trim();

    const finalStates = parseList(
        document.getElementById("finalStates").value
    );

    const transitionText =
        document.getElementById("transitions").value.trim();


    // Validasi input kosong
    if (states.length === 0) {
        throw new Error("Himpunan state (Q) belum diisi.");
    }

    if (alphabet.length === 0) {
        throw new Error("Himpunan input (Σ) belum diisi.");
    }

    if (!initialState) {
        throw new Error("State awal belum diisi.");
    }

    if (finalStates.length === 0) {
        throw new Error("State akhir belum diisi.");
    }

    if (!transitionText) {
        throw new Error("Fungsi transisi belum diisi.");
    }


    // Validasi simbol tunggal
    if (alphabet.some(symbol => symbol.length !== 1)) {
        throw new Error(
            "Setiap simbol alphabet harus satu karakter."
        );
    }

    if (alphabet.includes("ε")) {
        throw new Error(
            "Simbol ε tidak perlu dimasukkan ke alphabet."
        );
    }


    // Validasi duplikasi
    if (new Set(states).size !== states.length) {
        throw new Error("Terdapat state yang duplikat.");
    }

    if (new Set(alphabet).size !== alphabet.length) {
        throw new Error("Terdapat simbol alphabet duplikat.");
    }

    if (new Set(finalStates).size !== finalStates.length) {
        throw new Error("Terdapat state akhir duplikat.");
    }


    // Validasi state awal
    if (!states.includes(initialState)) {
        throw new Error(
            "State awal tidak terdapat dalam himpunan Q."
        );
    }


    // Validasi state akhir
    for (const state of finalStates) {
        if (!states.includes(state)) {
            throw new Error(
                `State akhir ${state} tidak terdapat dalam Q.`
            );
        }
    }


    // Membuat struktur transisi
    const transitions = new Map();


    // Membaca setiap baris transisi
    const lines = transitionText
        .split("\n")
        .map(line => line.trim())
        .filter(line => line !== "");


    lines.forEach((line, index) => {

        const parts = line.split(",").map(
            item => item.trim()
        );

        if (parts.length !== 3 || parts.some(p => p === "")) {
            throw new Error(
                `Format transisi pada baris ${index + 1} salah.`
            );
        }

        const [from, symbol, to] = parts;

        // Validasi state asal
        if (!states.includes(from)) {
            throw new Error(
                `State asal ${from} tidak ditemukan.`
            );
        }

        // Validasi state tujuan
        if (!states.includes(to)) {
            throw new Error(
                `State tujuan ${to} tidak ditemukan.`
            );
        }

        // Validasi simbol
        const isEpsilon = ["ε", "epsilon", "lambda"].includes(
            symbol.toLowerCase()
        );

        if (!alphabet.includes(symbol) && !(type === "NFA" && isEpsilon)) {
            throw new Error(
                `Simbol ${symbol} tidak terdapat dalam alphabet.`
            );
        }

        // DFA tidak boleh memiliki transisi
        // dengan tujuan berbeda untuk input yang sama.
        const key = `${from}|${symbol}`;

        if (!transitions.has(key)) {
            transitions.set(key, new Set());
        }

        const destinations = transitions.get(key);

        if (type === "DFA" && destinations.size > 0 &&
            !destinations.has(to)) {
            throw new Error(
                `DFA memiliki lebih dari satu tujuan untuk ${from} dengan input ${symbol}.`
            );
        }

        destinations.add(to);

    });


    // Mengembalikan definisi mesin
    return {
        type,
        states,
        alphabet,
        initialState,
        finalStates,
        transitions
    };

}


/* =====================================
   MEMBUAT MESIN
===================================== */

function buildMachine() {

    try {

        // Membaca definisi mesin
        const machine = readMachineDefinition();

        // Menyimpan definisi mesin
        machineDefinition = machine;

        // Menampilkan diagram FSM
        renderDiagram(machine);

        // Memperbarui status
        const status = document.getElementById("machineStatus");

        status.textContent = machine.type + " Berhasil Dibuat";

        status.style.background = "#dcfce7";
        status.style.color = "#15803d";

        // Menampilkan informasi
        showMessage(
            `${machine.type} berhasil dibuat! ` +
            `Jumlah state: ${machine.states.length}, ` +
            `jumlah transisi: ${machine.transitions.size}.`
        );

        console.log("Definisi Mesin:", machine);

        console.log(
            "State:",
            machine.states
        );

        console.log(
            "Alphabet:",
            machine.alphabet
        );

        console.log(
            "Transisi:",
            machine.transitions
        );

    } catch (error) {

        machineDefinition = null;

        const status = document.getElementById("machineStatus");

        status.textContent = "Definisi Tidak Valid";

        status.style.background = "#fee2e2";
        status.style.color = "#dc2626";

        showError(error.message);

        console.error(error);

    }

}


/* =====================================
   MEMUAT CONTOH MESIN
===================================== */

function loadExample() {

    document.getElementById("machineType").value = "DFA";

    document.getElementById("states").value =
        "q0, q1";

    document.getElementById("alphabet").value =
        "0, 1";

    document.getElementById("initialState").value =
        "q0";

    document.getElementById("finalStates").value =
        "q0";

    document.getElementById("transitions").value =
`q0,0,q0
q0,1,q1
q1,0,q0
q1,1,q1`;

    machineDefinition = null;

    document.getElementById("machineStatus").textContent =
        "Contoh Dimuat";

    document.getElementById("machineStatus").style.background =
        "#dbeafe";

    document.getElementById("machineStatus").style.color =
        "#1d4ed8";

    showMessage(
        "Contoh mesin DFA berhasil dimuat. Klik Buat Diagram Mesin."
    );

}


/* =====================================
   EVENT LISTENERS
===================================== */

document.getElementById("buildMachine")
    .addEventListener("click", buildMachine);

document.getElementById("loadExample")
    .addEventListener("click", loadExample);



/* =====================================
   FSM DIAGRAM VISUALIZATION
   SVG RENDERING
===================================== */

// Mengubah teks menjadi aman untuk SVG
function escapeSVG(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;"
    })[char]);
}



/* =====================================
   INTERACTIVE FSM DIAGRAM
===================================== */

function renderDiagram(machine) {

    const container = document.getElementById("diagramArea");

    const states = machine.states;

    const width = Math.max(650, states.length * 180);
    const height = 390;

    const centerX = width / 2;
    const centerY = height / 2;

    const radius = Math.min(
        115,
        Math.max(65, states.length * 18)
    );

    const nodeRadius = 28;

    const positions = {};

    // Mengatur posisi state
    states.forEach((state, index) => {

        const angle =
            (2 * Math.PI * index / states.length) -
            Math.PI / 2;

        positions[state] = {
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
        };

    });

    let svg = `
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 ${width} ${height}"
        width="${width}"
        height="${height}"
        style="min-width:${width}px;display:block"
    >

        <defs>
            <marker
                id="arrow"
                markerWidth="10"
                markerHeight="10"
                refX="8"
                refY="3"
                orient="auto"
                markerUnits="strokeWidth"
            >
                <path d="M0,0 L0,6 L9,3z" fill="#64748b"/>
            </marker>

            <marker
                id="activeArrow"
                markerWidth="10"
                markerHeight="10"
                refX="8"
                refY="3"
                orient="auto"
                markerUnits="strokeWidth"
            >
                <path d="M0,0 L0,6 L9,3z" fill="#2563eb"/>
            </marker>
        </defs>
    `;

    // Mengelompokkan transisi
    const groupedTransitions = new Map();

    for (const [key, destinations] of machine.transitions) {

        const [from, symbol] = key.split("|");

        for (const to of destinations) {

            const groupKey = `${from}|${to}`;

            if (!groupedTransitions.has(groupKey)) {

                groupedTransitions.set(groupKey, {
                    from,
                    to,
                    symbols: []
                });

            }

            groupedTransitions.get(groupKey).symbols.push(symbol);

        }

    }

    // Menggambar transisi
    for (const transition of groupedTransitions.values()) {

        const { from, to, symbols } = transition;

        const start = positions[from];
        const end = positions[to];

        const label = escapeSVG(
            [...new Set(symbols)].join(", ")
        );

        let path = "";
        let labelX = 0;
        let labelY = 0;

        if (from === to) {

            path = `
                M ${start.x - 15} ${start.y - 22}
                C ${start.x - 65} ${start.y - 95},
                  ${start.x + 65} ${start.y - 95},
                  ${start.x + 15} ${start.y - 22}
            `;

            labelX = start.x;
            labelY = start.y - 88;

        } else {

            const dx = end.x - start.x;
            const dy = end.y - start.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            const ux = dx / distance;
            const uy = dy / distance;

            const startX = start.x + ux * nodeRadius;
            const startY = start.y + uy * nodeRadius;

            const endX = end.x - ux * (nodeRadius + 8);
            const endY = end.y - uy * (nodeRadius + 8);

            const reverseExists =
                groupedTransitions.has(`${to}|${from}`);

            const curve = reverseExists ? 30 : 0;

            const midX = (startX + endX) / 2;
            const midY = (startY + endY) / 2;

            const controlX = midX - uy * curve;
            const controlY = midY + ux * curve;

            path = `
                M ${startX} ${startY}
                Q ${controlX} ${controlY}
                  ${endX} ${endY}
            `;

            labelX =
                0.25 * startX +
                0.5 * controlX +
                0.25 * endX;

            labelY =
                0.25 * startY +
                0.5 * controlY +
                0.25 * endY - 9;

        }

        const fromAttr = escapeSVG(from);
        const toAttr = escapeSVG(to);
        const symbolsAttr = symbols.map(escapeSVG).join("|");

        svg += `
            <path
                class="fsm-transition"
                data-from="${fromAttr}"
                data-to="${toAttr}"
                data-symbols="${symbolsAttr}"
                d="${path}"
                fill="none"
                stroke="#64748b"
                stroke-width="2"
                marker-end="url(#arrow)"
            />

            <text
                class="fsm-label"
                data-from="${fromAttr}"
                data-to="${toAttr}"
                data-symbols="${symbolsAttr}"
                x="${labelX}"
                y="${labelY}"
                text-anchor="middle"
                font-size="13"
                font-weight="600"
                fill="#1d4ed8"
            >
                ${label}
            </text>
        `;

    }

    // Panah state awal
    const initial = positions[machine.initialState];

    svg += `
        <path
            d="M ${initial.x - 65} ${initial.y}
               L ${initial.x - 31} ${initial.y}"
            stroke="#16a34a"
            stroke-width="2.5"
            fill="none"
            marker-end="url(#arrow)"
        />
    `;

    // Menggambar state
    states.forEach(state => {

        const position = positions[state];

        const isFinal = machine.finalStates.includes(state);

        svg += `
            <g
                class="fsm-state ${isFinal ? "final" : ""}"
                data-state="${escapeSVG(state)}"
            >

                <circle
                    cx="${position.x}"
                    cy="${position.y}"
                    r="${nodeRadius}"
                    fill="#ffffff"
                    stroke="${isFinal ? "#16a34a" : "#2563eb"}"
                    stroke-width="2.5"
                />

                ${isFinal ? `
                    <circle
                        cx="${position.x}"
                        cy="${position.y}"
                        r="${nodeRadius - 5}"
                        fill="none"
                        stroke="#16a34a"
                        stroke-width="2"
                    />
                ` : ""}

                <text
                    x="${position.x}"
                    y="${position.y + 5}"
                    text-anchor="middle"
                    font-size="14"
                    font-weight="700"
                    fill="#14213d"
                >
                    ${escapeSVG(state)}
                </text>

            </g>
        `;

    });

    svg += "</svg>";

    container.innerHTML = svg;

    updateDiagramHighlight();

}


/* =====================================
   DFA & NFA SIMULATION ENGINE
===================================== */

// Menyimpan data simulasi
let simulation = {
    input: "",
    position: 0,
    history: [],
    currentStates: new Set(),
    finished: false
};


// Mengecek apakah mesin menggunakan NFA
function isNFA() {
    return machineDefinition.type === "NFA";
}


// Mengambil state tujuan berdasarkan state asal dan simbol
function getNextStates(state, symbol) {

    const key = `${state}|${symbol}`;

    return machineDefinition.transitions.get(key) || new Set();

}


/* =====================================
   EPSILON CLOSURE
===================================== */

// Mencari semua state yang dapat dicapai
// tanpa membaca simbol input.
function epsilonClosure(states) {

    const result = new Set(states);
    const stack = [...states];

    while (stack.length > 0) {

        const current = stack.pop();

        const epsilonStates = getNextStates(current, "ε");

        for (const nextState of epsilonStates) {

            if (!result.has(nextState)) {

                result.add(nextState);
                stack.push(nextState);

            }

        }

    }

    return result;

}


/* =====================================
   DFA TRANSITION
===================================== */

function processDFA(currentStates, symbol) {

    const currentState = [...currentStates][0];

    if (!currentState) {
        return new Set();
    }

    return new Set(getNextStates(currentState, symbol));

}


/* =====================================
   NFA TRANSITION
===================================== */

function processNFA(currentStates, symbol) {

    // Memastikan semua state awal sudah
    // mencakup epsilon closure.
    const currentClosure = epsilonClosure(currentStates);

    const nextStates = new Set();

    // Memproses setiap kemungkinan state
    for (const state of currentClosure) {

        const destinations = getNextStates(state, symbol);

        for (const destination of destinations) {

            nextStates.add(destination);

        }

    }

    // Mengambil epsilon closure setelah transisi
    return epsilonClosure(nextStates);

}


/* =====================================
   MEMULAI SIMULASI
===================================== */

function initializeSimulation() {

    if (!machineDefinition) {

        showError(
            "Buat diagram mesin terlebih dahulu."
        );

        return false;

    }

    const input = document.getElementById("testString").value;

    // Validasi setiap simbol input
    for (const symbol of input) {

        if (!machineDefinition.alphabet.includes(symbol)) {

            showError(
                `Simbol '${symbol}' tidak terdapat dalam alphabet mesin.`
            );

            return false;

        }

    }

    // Menentukan state awal
    let initialStates = new Set([
        machineDefinition.initialState
    ]);

    // NFA perlu epsilon closure
    if (isNFA()) {

        initialStates = epsilonClosure(initialStates);

    }

    simulation = {

        input,
        position: 0,

        history: [
            {
                position: 0,
                states: new Set(initialStates)
            }
        ],

        currentStates: new Set(initialStates),

        finished: false

    };

    updateSimulationDisplay();

    return true;

}


/* =====================================
   MEMPROSES SATU LANGKAH
===================================== */

function simulationStep() {

    if (!machineDefinition) {
        showError("Mesin belum dibuat.");
        return;
    }

    if (simulation.history.length === 0) {

        if (!initializeSimulation()) return;

    }

    if (simulation.position >= simulation.input.length) {

        simulation.finished = true;
        updateSimulationDisplay();

        return;

    }

    const symbol = simulation.input[simulation.position];

    let nextStates;

    // Memilih algoritma sesuai jenis mesin
    if (isNFA()) {

        nextStates = processNFA(
            simulation.currentStates,
            symbol
        );

    } else {

        nextStates = processDFA(
            simulation.currentStates,
            symbol
        );

    }

    // Memperbarui posisi input
    simulation.position++;

    simulation.currentStates = new Set(nextStates);

    // Menyimpan riwayat langkah
    simulation.history.push({

        position: simulation.position,

        states: new Set(nextStates)

    });

    simulation.finished =
        simulation.position >= simulation.input.length;

    updateSimulationDisplay();

}


/* =====================================
   STEP BACKWARD
===================================== */

function simulationBackward() {

    if (simulation.history.length <= 1) {

        showMessage(
            "Sudah berada pada langkah awal."
        );

        return;

    }

    // Menghapus langkah terakhir
    simulation.history.pop();

    // Mengambil langkah sebelumnya
    const previous =
        simulation.history[simulation.history.length - 1];

    simulation.position = previous.position;

    simulation.currentStates = new Set(previous.states);

    simulation.finished = false;

    updateSimulationDisplay();

}


/* =====================================
   MENENTUKAN HASIL SIMULASI
===================================== */

function getSimulationResult() {

    const currentStates = simulation.currentStates;

    const finalStates = machineDefinition.finalStates;

    // Diterima jika minimal satu state aktif
    // termasuk ke dalam himpunan final state.
    const accepted = [...currentStates].some(
        state => finalStates.includes(state)
    );

    return accepted;

}


/* =====================================
   MENAMPILKAN HASIL SIMULASI
===================================== */

function updateSimulationDisplay() {

    const positionElement =
        document.getElementById("position");

    const activeStateElement =
        document.getElementById("activeState");

    const visualization =
        document.getElementById("stringVisualization");

    const result =
        document.getElementById("result");

    // Menampilkan posisi input
    positionElement.textContent =
        `${simulation.position} / ${simulation.input.length}`;

    // Menampilkan state aktif
    const activeStates = [...simulation.currentStates];

    activeStateElement.textContent =
        activeStates.length > 0
            ? activeStates.join(", ")
            : "Tidak ada state";


    // Menampilkan visualisasi string
    if (simulation.input.length === 0) {

        visualization.innerHTML =
            "<span>String kosong (ε)</span>";

    } else {

        visualization.innerHTML = "";

        [...simulation.input].forEach((symbol, index) => {

            const span = document.createElement("span");

            span.className = "string-symbol";

            span.textContent = symbol;

            if (index < simulation.position) {

                span.classList.add("processed");

            } else if (index === simulation.position) {

                span.classList.add("current");

            }

            visualization.appendChild(span);

        });

    }


    // Menampilkan status simulasi
    if (simulation.finished) {

        const accepted = getSimulationResult();

        if (accepted) {

            result.className = "result-box accepted";

            result.textContent =
                "✓ ACCEPTED - String diterima oleh mesin.";

        } else {

            result.className = "result-box rejected";

            result.textContent =
                "✗ REJECTED - String ditolak oleh mesin.";

        }

    } else {

        result.className = "result-box";

        result.textContent =
            "Simulasi berjalan...";

    }

// Memperbarui highlighting diagram
updateDiagramHighlight();
}


/* =====================================
   SIMULATION BUTTON EVENTS
===================================== */

document.getElementById("startBtn")
    .addEventListener("click", initializeSimulation);

document.getElementById("forwardBtn")
    .addEventListener("click", simulationStep);

document.getElementById("backwardBtn")
    .addEventListener("click", simulationBackward);

document.getElementById("runAllBtn")
    .addEventListener("click", function () {

        if (!machineDefinition) {
            showError("Mesin belum dibuat.");
            return;
        }

        if (!simulation.history.length) {
            if (!initializeSimulation()) return;
        }

        while (
            simulation.position < simulation.input.length
        ) {
            simulationStep();
        }

    });


/* =====================================
   UPDATE DIAGRAM HIGHLIGHT
===================================== */

function updateDiagramHighlight() {

    if (!machineDefinition || !simulation.history.length) {
        return;
    }

    const svg = document.querySelector("#diagramArea svg");

    if (!svg) return;

    const position = simulation.position;

    const currentStates = simulation.currentStates;

    // Mengumpulkan state yang pernah dikunjungi
    const visitedStates = new Set();

    simulation.history.forEach(step => {

        step.states.forEach(state => {
            visitedStates.add(state);
        });

    });

    // Highlight setiap state
    svg.querySelectorAll(".fsm-state").forEach(node => {

        const state = node.dataset.state;

        node.classList.remove(
            "active",
            "visited",
            "final-active"
        );

        if (currentStates.has(state)) {

            if (machineDefinition.finalStates.includes(state)) {

                node.classList.add("final-active");

            } else {

                node.classList.add("active");

            }

        } else if (visitedStates.has(state)) {

            node.classList.add("visited");

        }

    });


    // Menentukan transisi yang sedang dilalui
    const previousStep = position > 0
        ? simulation.history[position - 1]
        : null;

    const currentStep = simulation.history[position];

    const usedSymbol = position > 0
        ? simulation.input[position - 1]
        : null;

    svg.querySelectorAll(".fsm-transition").forEach(path => {

        const from = path.dataset.from;
        const to = path.dataset.to;

        const symbols = path.dataset.symbols.split("|");

        const isActive = previousStep &&
            previousStep.states.has(from) &&
            currentStep.states.has(to) &&
            symbols.includes(usedSymbol);

        path.classList.toggle("active", Boolean(isActive));

        path.setAttribute(
            "marker-end",
            isActive ? "url(#activeArrow)" : "url(#arrow)"
        );

    });


    // Highlight label transisi
    svg.querySelectorAll(".fsm-label").forEach(label => {

        const from = label.dataset.from;
        const to = label.dataset.to;

        const symbols = label.dataset.symbols.split("|");

        const isActive = previousStep &&
            previousStep.states.has(from) &&
            currentStep.states.has(to) &&
            symbols.includes(usedSymbol);

        label.classList.toggle("active", Boolean(isActive));

    });

}
