(function () {
    var eras = {};
    window.SUANJING_CONTENT.items.forEach(function (item) {
        if (item.kind !== "ERA") return;
        eras[item.slug] = {
            title: item.title, subtitle: item.subtitle, text: item.summary,
            video: item.videoUrl, videoCaption: item.videoCaption
        };
    });

    var detail = document.getElementById("historyDetail");
    var cards = document.querySelectorAll(".history-card");

    cards.forEach(function (card) {
        card.addEventListener("click", function () {
            var era = eras[card.dataset.era];
            document.querySelector(".history-page").dataset.era = card.dataset.era;
            cards.forEach(function (item) {
                item.classList.remove("is-selected");
                item.setAttribute("aria-pressed", "false");
            });
            card.classList.add("is-selected");
            card.setAttribute("aria-pressed", "true");
            detail.innerHTML = "";
            var heading = document.createElement("h2");
            heading.textContent = era.title;
            var subtitle = document.createElement("small");
            subtitle.textContent = era.subtitle;
            heading.appendChild(subtitle);
            var paragraph = document.createElement("p");
            paragraph.textContent = era.text;
            var link = document.createElement("a");
            link.className = "history-more";
            link.href = "era-" + card.dataset.era + ".html";
            link.textContent = "阅读本期史料";
            detail.appendChild(heading);
            detail.appendChild(paragraph);
            detail.appendChild(link);
            var host = document.createElement("div");
            host.id = "historyVideo";
            detail.appendChild(host);
            if (window.SuanjingVideo && era.video) {
                SuanjingVideo.mount(host, era.video, era.videoCaption);
            }
        });
    });

    SuanjingAPI.ready.then(function () {
        if (!SuanjingAPI.state.online) return;
        SuanjingAPI.request("content?kind=era&pageSize=20").then(function (data) {
            data.items.forEach(function (item) {
                if (eras[item.slug]) {
                    eras[item.slug].title = item.title;
                    eras[item.slug].text = item.summary;
                    if (item.videoUrl) eras[item.slug].video = item.videoUrl;
                    if (item.videoCaption) eras[item.slug].videoCaption = item.videoCaption;
                }
            });
            var selected = document.querySelector(".history-card.is-selected");
            if (selected) selected.click();
        }).catch(function () {});
    });
})();
