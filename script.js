
const canvas = document.getElementById("ledCanvas");
const ctx = canvas.getContext("2d", { alpha: false });

const intro = document.getElementById("intro");
const passwordInput = document.getElementById("password");
const unlockBtn = document.getElementById("unlockBtn");
const errorMessage = document.getElementById("error");
const romanticSong = document.getElementById("romanticSong");

const SECRET_PASSWORD = "muskan";

let particles = [];
let stars = [];

let photoReady = false;
let animationStarted = false;

let laserY = 0;
let frameCount = 0;

let width = window.innerWidth;
let height = window.innerHeight;

let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

const photo = new Image();

function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;

    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    if (photoReady) {
        createPortraitParticles();
    }
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();

photo.onload = function () {
    photoReady = true;
    createPortraitParticles();
};

photo.onerror = function () {
    errorMessage.textContent =
        "Unable to load face.jpg. Please check the image file.";
};

photo.src = "./face.jpg";

function createPortraitParticles() {
    if (!photoReady) return;

    const tempCanvas = document.createElement("canvas");
    const tempCtx = tempCanvas.getContext("2d", {
        willReadFrequently: true
    });

    tempCanvas.width = width;
    tempCanvas.height = height;

    const scale = Math.max(
        width / photo.width,
        height / photo.height
    );

    const imgWidth = photo.width * scale;
    const imgHeight = photo.height * scale;

    const offsetX = (width - imgWidth) / 2;
    const offsetY = (height - imgHeight) / 2;

    tempCtx.drawImage(
        photo,
        offsetX,
        offsetY,
        imgWidth,
        imgHeight
    );

    const imageData = tempCtx.getImageData(
        0,
        0,
        width,
        height
    );

    particles = [];

    const gap = 5;

    for (let y = 0; y < height; y += gap) {
        for (let x = 0; x < width; x += gap) {

            const index = (y * width + x) * 4;

            const r = imageData.data[index];
            const g = imageData.data[index + 1];
            const b = imageData.data[index + 2];
            const a = imageData.data[index + 3];

            if (a > 100) {

                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,

                    targetX: x,
                    targetY: y,

                    r: r,
                    g: g,
                    b: b,

                    alpha: 0,
                    size: 1.8
                });
            }
        }
    }

    createStars();
}

function createStars() {
    stars = [];

    for (let i = 0; i < 60; i++) {

        stars.push({
            x: Math.random() * width,
            y: Math.random() * height,

            size: Math.random() * 1.8,
            alpha: Math.random(),

            speed: 0.008 + Math.random() * 0.008
        });
    }
}

function drawStars() {
    ctx.shadowBlur = 0;

    stars.forEach(star => {

        star.alpha += star.speed;

        if (star.alpha > 1 || star.alpha < 0.1) {
            star.speed *= -1;
        }

        ctx.fillStyle =
            `rgba(120,180,255,${star.alpha})`;

        ctx.fillRect(
            star.x,
            star.y,
            star.size,
            star.size
        );
    });
}

function drawParticles() {

    ctx.shadowBlur = 0;

    particles.forEach(particle => {

        const dx = particle.targetX - particle.x;
        const dy = particle.targetY - particle.y;

        particle.x += dx * 0.045;
        particle.y += dy * 0.045;

        if (particle.alpha < 1) {
            particle.alpha += 0.025;
        }

        ctx.fillStyle =
            `rgba(${particle.r},${particle.g},${particle.b},${particle.alpha})`;

        ctx.fillRect(
            particle.x,
            particle.y,
            particle.size,
            particle.size
        );
    });
}

function drawGlow() {

    const pulse =
        0.5 + Math.sin(Date.now() * 0.002) * 0.12;

    ctx.save();

    ctx.globalAlpha = pulse;

    ctx.strokeStyle = "rgba(30,140,255,0.35)";
    ctx.lineWidth = 2;

    ctx.strokeRect(
        2,
        2,
        width - 4,
        height - 4
    );

    ctx.restore();
}

function animate() {

    if (!animationStarted) return;

    ctx.fillStyle = "#02030a";

    ctx.fillRect(
        0,
        0,
        width,
        height
    );

    drawStars();
    drawParticles();

    frameCount++;

    drawGlow();

    requestAnimationFrame(animate);
}

function startAnimation() {

    if (animationStarted) return;

    animationStarted = true;

    animate();
}

async function unlockExperience() {

    const enteredPassword =
        passwordInput.value.trim();

    if (enteredPassword !== SECRET_PASSWORD) {

        errorMessage.textContent =
            "Incorrect password. Try again ❤️";

        passwordInput.value = "";
        passwordInput.focus();

        return;
    }

    if (!photoReady) {

        errorMessage.textContent =
            "Please wait. The picture is loading...";

        return;
    }

    unlockBtn.disabled = true;

    unlockBtn.textContent =
        "Opening your surprise...";

    try {

        romanticSong.loop = true;

        await romanticSong.play();

    } catch (error) {

        console.error(
            "Song playback error:",
            error
        );

        errorMessage.textContent =
            "The song could not be played, but your surprise is ready.";
    }

    intro.classList.add("hidden");

    startAnimation();
}

unlockBtn.addEventListener(
    "click",
    unlockExperience
);

passwordInput.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {
            unlockExperience();
        }

    }
);
