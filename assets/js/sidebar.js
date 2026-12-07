document.addEventListener("DOMContentLoaded", () => {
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
});
