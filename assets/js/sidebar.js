document.addEventListener("DOMContentLoaded", () => {
    initActiveLink();
    initMobileDrawer();
});

/* 스크롤 위치에 맞춰 활성 메뉴 변경 */
function initActiveLink() {
    const links = document.querySelectorAll(".sidebar-link");
    const sections = Array.from(document.querySelectorAll(".portfolio-section"));
    let current = null;
    let ticking = false;

    function setActive(id) {
        if (id === current) return;
        current = id;
        links.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
    }

    // 화면 위에서 35% 지점을 지난 마지막 섹션을 현재 섹션으로 판단
    function update() {
        ticking = false;

        const atBottom =
            window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;

        if (atBottom) {
            setActive(sections[sections.length - 1].id);
            return;
        }

        const line = window.innerHeight * 0.35;
        let activeId = sections[0].id;

        sections.forEach((section) => {
            if (section.getBoundingClientRect().top <= line) activeId = section.id;
        });

        setActive(activeId);
    }

    window.addEventListener("scroll", () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
    }, { passive: true });

    window.addEventListener("resize", update);

    update();
}

/* 모바일: 햄버거 버튼으로 사이드바 열기/닫기 */
function initMobileDrawer() {
    const sidebar = document.getElementById("sidebar");
    const toggle = document.getElementById("sidebar-toggle");
    const overlay = document.getElementById("sidebar-overlay");
    if (!sidebar || !toggle || !overlay) return;

    function setOpen(open) {
        sidebar.classList.toggle("is-open", open);
        overlay.classList.toggle("is-visible", open);
        document.body.classList.toggle("sidebar-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }

    const isOpen = () => sidebar.classList.contains("is-open");

    toggle.addEventListener("click", () => setOpen(!isOpen()));
    overlay.addEventListener("click", () => setOpen(false));

    // 메뉴를 누르면 이동과 동시에 닫기
    sidebar.querySelectorAll(".sidebar-link").forEach((link) => {
        link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && isOpen()) {
            setOpen(false);
            toggle.focus();
        }
    });

    // 화면이 넓어지면(데스크톱) 열린 상태를 정리
    window.matchMedia("(min-width: 769px)").addEventListener("change", (e) => {
        if (e.matches) setOpen(false);
    });
}
