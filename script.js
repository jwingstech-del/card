const toast = document.getElementById("toast");
const avatarBtn = document.getElementById("avatarBtn");
const characterSvg = document.getElementById("characterSvg");
const mouth = document.getElementById("mouth");
const eyes = document.querySelectorAll(".eye");

const MOUTH_NORMAL = "M92 118 Q100 124 108 118";
const MOUTH_HAPPY = "M88 116 Q100 130 112 116";
const PUPIL_MAX = 4.5;

let toastTimer = null;
let greetingTimer = null;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast("클립보드에 복사되었습니다.");
  } catch {
    showToast("복사에 실패했습니다.");
  }
}

document.querySelectorAll(".contact-item").forEach((item) => {
  item.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    copyText(item.dataset.copy);
  });
});

document.getElementById("copyAll").addEventListener("click", () => {
  const text = [
    "산드라",
    "대표",
    "kdio@sandra.com",
    "010-1111-1111",
    "https://www.linkedin.com/",
  ].join("\n");
  copyText(text);
});

function initEyeTracking() {
  eyes.forEach((eye) => {
    const cx = Number(eye.dataset.cx);
    const cy = Number(eye.dataset.cy);
    const pupil = eye.querySelector(".pupil-group");
    pupil.setAttribute("transform", `translate(${cx}, ${cy})`);
  });

  document.addEventListener("mousemove", (e) => {
    if (avatarBtn.classList.contains("greeting")) return;

    const point = characterSvg.createSVGPoint();
    point.x = e.clientX;
    point.y = e.clientY;
    const cursor = point.matrixTransform(characterSvg.getScreenCTM().inverse());

    eyes.forEach((eye) => {
      const cx = Number(eye.dataset.cx);
      const cy = Number(eye.dataset.cy);
      const pupil = eye.querySelector(".pupil-group");
      const dx = cursor.x - cx;
      const dy = cursor.y - cy;
      const distance = Math.hypot(dx, dy);
      const scale = distance > PUPIL_MAX ? PUPIL_MAX / distance : 1;

      pupil.setAttribute(
        "transform",
        `translate(${cx + dx * scale}, ${cy + dy * scale})`
      );
    });
  });
}

function resetPupilsToCenter() {
  eyes.forEach((eye) => {
    const cx = Number(eye.dataset.cx);
    const cy = Number(eye.dataset.cy);
    eye.querySelector(".pupil-group").setAttribute(
      "transform",
      `translate(${cx}, ${cy})`
    );
  });
}

function playGreeting() {
  if (avatarBtn.classList.contains("greeting")) return;

  resetPupilsToCenter();
  avatarBtn.classList.add("greeting");
  mouth.setAttribute("d", MOUTH_HAPPY);
  showToast("같이 춤춰요! 🎵");

  clearTimeout(greetingTimer);
  greetingTimer = setTimeout(() => {
    avatarBtn.classList.remove("greeting");
    mouth.setAttribute("d", MOUTH_NORMAL);
  }, 2300);
}

avatarBtn.addEventListener("click", playGreeting);
initEyeTracking();

document.getElementById("shareCard").addEventListener("click", async () => {
  const shareData = {
    title: "산드라 · 웹 명함",
    text: "산드라 | 대표\nkdio@sandra.com | 010-1111-1111",
    url: window.location.href,
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch (err) {
      if (err.name !== "AbortError") {
        copyText(shareData.text);
      }
    }
  } else {
    copyText(shareData.text);
  }
});
