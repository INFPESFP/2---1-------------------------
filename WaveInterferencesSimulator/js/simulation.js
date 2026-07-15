// ============================
// 데이터
// ============================

let waves = [];

let nextWaveId = 1;

let settings = {
    amplitude: 1,
    frequency: 1,
    phase: 0
};

let result = {
    maxAmplitude: 0,
    cancellationRate: 0,
    status: "-"
};

// ============================
// 함수
// ============================

// 함수 생성
function createWave() {

    const waveColors = [
        "#2563EB", // 파랑
        "#DC2626", // 빨강
        "#16A34A", // 초록
        "#9333EA", // 보라
        "#F59E0B", // 주황
        "#06B6D4", // 하늘
        "#EC4899", // 분홍
        "#6B7280"  // 회색
    ];

    const wave = {
        id: nextWaveId,
        amplitude: settings.amplitude,
        frequency: settings.frequency,
        phase: settings.phase,
        visible: true,
        color: waveColors[(nextWaveId - 1) % waveColors.length]
    };

    waves.push(wave);

    nextWaveId++;

    console.log("waves =", waves);

    updateUI();

    drawGraphs();

    drawResultGraph();

    calculateResult();

}

// 파형 계산
function calculateWave() {

}

function toggleWave(id) {

    const wave = waves.find(function (wave) {
        return wave.id === id;
    });

    if (!wave) return;

    wave.visible = !wave.visible;

    updateUI();
    drawGraphs();
    drawResultGraph();
    calculateResult();

}

// 그래프 그리기
function drawGraphs() {

    const canvas = document.getElementById("waveCanvas");
    const ctx = canvas.getContext("2d");

    // Canvas 크기 설정
    canvas.width = canvas.clientWidth;
    canvas.height = 300;

    // 화면 지우기
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // ============================
    // 좌표축
    // ============================

    ctx.strokeStyle = "#444";
    ctx.lineWidth = 2;

    // x축
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();

    // y축
    ctx.beginPath();
    ctx.moveTo(50, 0);
    ctx.lineTo(50, canvas.height);
    ctx.stroke();

    // ============================
    // 저장된 모든 함수 그리기
    // ============================

    waves.forEach(function (wave) {

        if (!wave.visible) return;

        ctx.beginPath();

        ctx.strokeStyle = wave.color;
        ctx.lineWidth = 2;

        const phaseRadians = wave.phase * Math.PI / 180;

        for (let x = 0; x <= canvas.width; x++) {

            const radians = (x / canvas.width) * 4 * Math.PI;

            const y =
                wave.amplitude *
                Math.sin(wave.frequency * radians + phaseRadians);

            const canvasY =
                canvas.height / 2 - y * 80;

            if (x === 0) {
                ctx.moveTo(x, canvasY);
            } else {
                ctx.lineTo(x, canvasY);
            }

        }

        ctx.stroke();

    });

}

function drawResultGraph() {

    const canvas = document.getElementById("resultCanvas");
    const ctx = canvas.getContext("2d");

    canvas.width = canvas.clientWidth;
    canvas.height = 300;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // x축
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();

    // y축
    ctx.beginPath();
    ctx.moveTo(50, 0);
    ctx.lineTo(50, canvas.height);
    ctx.stroke();

    // ============================
    // 합성 함수 그리기
    // ============================

    ctx.beginPath();

    ctx.strokeStyle = "red";
    ctx.lineWidth = 2;

    for (let x = 0; x <= canvas.width; x++) {

        const radians = (x / canvas.width) * 4 * Math.PI;

        let sum = 0;

        waves.forEach(function (wave) {

            if (!wave.visible) return;

            const phaseRadians = wave.phase * Math.PI / 180;

            sum +=
                wave.amplitude *
                Math.sin(wave.frequency * radians + phaseRadians);

        });

        const canvasY = canvas.height / 2 - sum * 80;

        if (x === 0) {
            ctx.moveTo(x, canvasY);
        } else {
            ctx.lineTo(x, canvasY);
        }

    }

    ctx.stroke();

}

// 결과 계산
function calculateResult() {

    if (waves.filter(wave => wave.visible).length === 0) {

        document.getElementById("maxAmplitude").textContent = "-";
        document.getElementById("cancellationRate").textContent = "-";
        document.getElementById("interferenceStatus").textContent = "실험 대기";

        return;
    }

    let maxAmplitude = 0;

    // 그래프를 그릴 때와 같은 범위로 계산
    for (let x = 0; x <= 500; x++) {

        const radians = (x / 500) * 4 * Math.PI;

        let sum = 0;

        waves.forEach(function (wave) {

            if (!wave.visible) return;

            const phaseRadians = wave.phase * Math.PI / 180;

            sum +=
                wave.amplitude *
                Math.sin(wave.frequency * radians + phaseRadians);

        });

        if (Math.abs(sum) > maxAmplitude) {
            maxAmplitude = Math.abs(sum);
        }

    }

    result.maxAmplitude = maxAmplitude;

    // 전체 진폭 합 계산
    let totalAmplitude = 0;

    waves.forEach(function (wave) {

        if (!wave.visible) return;

        totalAmplitude += wave.amplitude;

    });

    let cancellationRate = 0;

    if (totalAmplitude > 0) {

        cancellationRate =
            (1 - maxAmplitude / totalAmplitude) * 100;

    }

    // 0~100% 범위로 제한
    cancellationRate = Math.max(0, Math.min(100, cancellationRate));

    result.cancellationRate = cancellationRate;

    let status = "";

    if (cancellationRate >= 90) {

        status = "상쇄간섭";

    }
    else if (cancellationRate <= 10) {

        status = "보강간섭";

    }
    else {

        status = "부분 간섭";

    }

    result.status = status;

    document.getElementById("maxAmplitude").textContent =
        maxAmplitude.toFixed(2);

    document.getElementById("cancellationRate").textContent =
        cancellationRate.toFixed(1) + "%";

    document.getElementById("interferenceStatus").textContent =
        status;

}

function resetSimulation() {

    // 생성된 함수 모두 삭제
    waves = [];

    // 함수 번호 초기화
    nextWaveId = 1;

    // 위상 초기화
    setPhase(0);

    // 결과 초기화
    result.maxAmplitude = 0;
    result.cancellationRate = 0;
    result.status = "-";

    // 화면 갱신
    updateUI();
    drawGraphs();
    drawResultGraph();
    calculateResult();

}

// 화면 업데이트
function updateUI() {

    const waveList = document.getElementById("waveList");

    waveList.innerHTML = "";

    waves.forEach(function (wave) {

        waveList.innerHTML += `
<div class="wave-item">

    <button class="toggle-button" onclick="toggleWave(${wave.id})">
        ${wave.visible ? "👁" : "🚫"}
    </button>

    <span style="color:${wave.color}; font-weight:bold;">
        ●
    </span>

    <span>
        Function ${wave.id} (${wave.phase}°)
    </span>

</div>
`;

    });

}

// ============================
// 시작
// ============================
function setPhase(phase) {

    settings.phase = phase;

    const phaseSlider = document.getElementById("phaseSlider");
    const currentPhase = document.getElementById("currentPhase");

    phaseSlider.value = phase;
    currentPhase.textContent = phase + "°";

}

function init() {

    const phaseSlider = document.getElementById("phaseSlider");

    const phase0 = document.getElementById("phase0");
    const phase90 = document.getElementById("phase90");
    const phase180 = document.getElementById("phase180");
    const phase270 = document.getElementById("phase270");

    const createWaveButton = document.getElementById("createWaveButton");

    const resetButton = document.getElementById("resetButton");

    resetButton.addEventListener("click", function () {
        resetSimulation();
    });

    phaseSlider.addEventListener("input", function () {
        setPhase(Number(phaseSlider.value));
    });

    phase0.addEventListener("click", function () {
        setPhase(0);
    });

    phase90.addEventListener("click", function () {
        setPhase(90);
    });

    phase180.addEventListener("click", function () {
        setPhase(180);
    });

    phase270.addEventListener("click", function () {
        setPhase(270);
    });

    createWaveButton.addEventListener("click", function () {
        createWave();
    });

    setPhase(settings.phase);

    drawGraphs();

    drawResultGraph();

    calculateResult();

}

init();