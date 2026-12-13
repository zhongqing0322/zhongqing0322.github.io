const previews = document.querySelector("[data-whale-previews]");

if (previews) {
    const tabList = previews.querySelector("[data-whale-tabs]");
    const tabs = Array.from(tabList.querySelectorAll("[data-whale-tab]"));
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

    function selectTab(index, focus = false) {
        tabs.forEach((tab, position) => {
            const selected = position === index;
            tab.setAttribute("aria-selected", String(selected));
            tab.tabIndex = selected ? 0 : -1;
            panels[position].hidden = !selected;
        });

        if (focus) tabs[index].focus();
    }

    tabList.setAttribute("role", "tablist");
    tabList.setAttribute("aria-label", "播放器功能预览");
    tabs.forEach((tab, index) => {
        tab.setAttribute("role", "tab");
        panels[index].setAttribute("role", "tabpanel");
        panels[index].setAttribute("aria-labelledby", tab.id);
        panels[index].tabIndex = 0;
        tab.addEventListener("click", () => selectTab(index));
        tab.addEventListener("keydown", (event) => {
            const targets = {
                ArrowLeft: (index - 1 + tabs.length) % tabs.length,
                ArrowRight: (index + 1) % tabs.length,
                Home: 0,
                End: tabs.length - 1,
            };
            if (!(event.key in targets)) return;
            event.preventDefault();
            selectTab(targets[event.key], true);
        });
    });
    selectTab(0);
    tabList.hidden = false;
    previews.classList.add("whale-enhanced");
}
