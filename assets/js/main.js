document.addEventListener("DOMContentLoaded", () => {
    initTypewriter();
    initHomeToAbout();
});

/* data-typewriter 속성의 문구를 한 글자씩 타이핑 */
function initTypewriter() {
    document.querySelectorAll("[data-typewriter]").forEach((el) => {
        const target = el.querySelector(".typing-text");
        const text = el.dataset.typewriter;
        let index = 0;

        if (!target) return;

        el.setAttribute("aria-label", text);

        (function type() {
            if (index >= text.length) return;
            target.textContent += text[index++];
            setTimeout(type, 100);
        })();
    });
}

/*
 * Home ↔ About 사이에서만 동작:
 * 휠 / 키보드 / 스크롤바 드래그 / 터치 등 방식에 상관없이
 * 1px만 움직여도 반대편 섹션으로 부드럽게 이동한다.
 * About 이후 구간은 일반 스크롤.
 */
function initHomeToAbout() {
    const home = document.getElementById("home");
    const about = document.getElementById("about");
    if (!home || !about) return;

    let ready = false;   // 로드/스크롤 복원이 끝나기 전에는 동작하지 않음
    let locked = false;
    let lockTimer = null;
    let lastY = window.scrollY;

    const aboutTop = () => about.getBoundingClientRect().top + window.scrollY;

    function lockFor(ms) {
        locked = true;
        clearTimeout(lockTimer);
        lockTimer = setTimeout(() => { locked = false; }, ms);
    }

    function goTo(target) {
        lockFor(1500);

        const startY = window.scrollY;
        const targetY = target.getBoundingClientRect().top + window.scrollY;

        const duration = 1200; // 이동 시간 (밀리초)
        const startTime = performance.now();

        function animate(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // 부드러운 가속 및 감속
            const ease = 0.5 - Math.cos(progress * Math.PI) / 2;

            window.scrollTo(0, startY + (targetY - startY) * ease);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        }

        requestAnimationFrame(animate);
    }

    // 새로고침 시 브라우저의 스크롤 위치 복원/레이아웃 변경으로 생기는
    // 스크롤 이벤트를 사용자 스크롤로 오인하지 않도록, 로드 후 잠시 뒤에 활성화
    function arm() {
        setTimeout(() => {
            lastY = window.scrollY;
            ready = true;
        }, 600);
    }

    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });

    window.addEventListener("scroll", () => {
        const y = window.scrollY;
        const movedDown = y > lastY;
        const movedUp = y < lastY;
        lastY = y;

        if (!ready || locked) return;

        // 맨 위(0 이하)는 무시: Safari 탄성 스크롤(바운스)로 값이 흔들리는 구간
        if (y <= 0) return;

        const inZone = y < aboutTop() - 1;   // Home ~ About 사이 구간
        if (!inZone) return;

        if (movedDown) goTo(about);
        else if (movedUp) goTo(home);
    }, { passive: true });

    // 사이드바 등 앵커 클릭 이동 중에는 자동 전환이 끼어들지 않게 잠금
    document.addEventListener("click", (e) => {
        if (e.target.closest('a[href^="#"]')) lockFor(1200);
    });
}
