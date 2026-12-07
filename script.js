
const welcome = document.getElementById("welcomeScreen");
const letter = document.getElementById("letterScreen");

const continueBtn = document.getElementById("continueBtn");
const mailEnvelope = document.querySelector(".mail-envelope");
const rainOverlay = document.getElementById("rainOverlay");
const finalLetter = document.querySelector(".final-letter");
const writingPen = document.getElementById("writingPen");
const letterBackgroundVideo = document.getElementById("letterBackgroundVideo");
const bouquetTransition = document.getElementById("bouquetTransition");
const bouquetBurst = document.getElementById("bouquetBurst");
const writingTargets = [...document.querySelectorAll(".write-target")];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let writingChars = [];
let writingStarted = false;
let letterOpened = false;

// Soft flower and heart rain that stays behind every screen
const rainSymbols = ["♡", "♥", "🌸", "✿", "🌷", "🌼"];

function createRainDrop() {
    const drop = document.createElement("span");
    const symbol = rainSymbols[Math.floor(Math.random() * rainSymbols.length)];
    const isFlower = symbol !== "♡" && symbol !== "♥";

    drop.className = `rain-drop ${isFlower ? "flower" : "heart"}`;
    drop.textContent = symbol;
    drop.style.left = `${Math.random() * 100}%`;
    drop.style.fontSize = `${14 + Math.random() * 15}px`;
    drop.style.animationDuration = `${5 + Math.random() * 4}s`;
    drop.style.setProperty("--drift", `${-70 + Math.random() * 140}px`);

    rainOverlay.appendChild(drop);

    setTimeout(() => drop.remove(), 9500);
}

for (let i = 0; i < 18; i++) {
    setTimeout(createRainDrop, i * 260);
}

setInterval(createRainDrop, 420);

function changeScreen(from, to) {
    from.classList.remove("active");

    setTimeout(() => {
        from.style.display = "none";
        to.style.display = "flex";
        to.classList.add("active");

        if (to === letter) {
            window.setTimeout(startWriting, 650);
        }
    }, 500);
}

// Continue button
function createBouquetBurst() {
    bouquetBurst.querySelectorAll(".burst-flower").forEach((flower) => flower.remove());

    const flowers = ["🌸", "🌷", "🌼", "✿", "❀", "♥", "🌸", "🌷", "✦", "🌼", "❀", "✿", "♥", "🌸"];

    flowers.forEach((symbol, index) => {
        const flower = document.createElement("span");
        const angle = (Math.PI * 2 * index) / flowers.length;
        const distance = 130 + Math.random() * 115;

        flower.className = "burst-flower";
        flower.textContent = symbol;
        flower.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
        flower.style.setProperty("--y", `${Math.sin(angle) * distance}px`);
        flower.style.setProperty("--delay", `${Math.random() * 90}ms`);
        flower.style.setProperty("--spin", `${-35 + Math.random() * 70}deg`);
        bouquetBurst.appendChild(flower);
    });
}

function playBouquetTransition() {
    createBouquetBurst();
    bouquetTransition.classList.add("active");

    window.setTimeout(() => {
        bouquetTransition.classList.add("blast");
    }, 760);

    // Let the bouquet burst begin before the letter fades into view.
    window.setTimeout(() => {
        changeScreen(welcome, letter);
    }, 900);

    window.setTimeout(() => {
        bouquetTransition.classList.remove("active", "blast");
    }, 1900);
}

function goToLetter() {
    if (letterOpened) return;

    letterOpened = true;
    startHearts();
    playBouquetTransition();

    letterBackgroundVideo?.play().catch(() => {
        // Some browsers wait for an extra user gesture before playing media.
    });
}

continueBtn.addEventListener("click", goToLetter);

mailEnvelope.addEventListener("click", goToLetter);
mailEnvelope.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        goToLetter();
    }
});

// Turn the letter into individual characters so it can appear like real-time handwriting.
function prepareWriting() {
    writingTargets.forEach((target) => {
        const textNodes = [];
        const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);

        while (walker.nextNode()) {
            textNodes.push(walker.currentNode);
        }

        textNodes.forEach((textNode) => {
            const fragment = document.createDocumentFragment();

            [...textNode.textContent].forEach((character) => {
                const characterSpan = document.createElement("span");
                characterSpan.className = "write-char";
                characterSpan.textContent = character;
                fragment.appendChild(characterSpan);
                writingChars.push(characterSpan);
            });

            textNode.parentNode.replaceChild(fragment, textNode);
        });
    });
}

function movePenTo(character) {
    const characterRect = character.getBoundingClientRect();
    const letterRect = finalLetter.getBoundingClientRect();

    writingPen.style.left = `${characterRect.right - letterRect.left - 3}px`;
    writingPen.style.top = `${characterRect.top - letterRect.top - 7}px`;
    writingPen.style.opacity = "1";
    writingPen.classList.remove("is-done");
}

function startWriting() {
    if (writingStarted) return;

    writingStarted = true;
    finalLetter.classList.remove("writing-pending");

    if (prefersReducedMotion) {
        writingChars.forEach((character) => character.classList.add("written"));
        writingPen.style.opacity = "0";
        writingPen.classList.add("is-done");
        return;
    }

    let characterIndex = 0;

    function writeNextCharacter() {
        const character = writingChars[characterIndex];

        if (!character) {
            window.setTimeout(() => {
                writingPen.style.opacity = "0";
                writingPen.classList.add("is-done");
            }, 500);
            return;
        }

        character.classList.add("written");
        movePenTo(character);
        characterIndex += 1;

        const pauseAfter = ".!?".includes(character.textContent) ? 145 : ",".includes(character.textContent) ? 85 : 25;
        window.setTimeout(writeNextCharacter, pauseAfter);
    }

    window.setTimeout(writeNextCharacter, 250);
}

prepareWriting();

// Floating hearts
function startHearts() {
    const container = document.getElementById("floatingHearts");

    setInterval(() => {
        const heart = document.createElement("span");

        heart.innerHTML = Math.random() > 0.5 ? "♡" : "♥";
        heart.style.left = Math.random() * 100 + "%";
        heart.style.animationDuration = (3 + Math.random() * 3) + "s";

        container.appendChild(heart);

        setTimeout(() => {
            heart.remove();
        }, 6000);

    }, 700);
}
