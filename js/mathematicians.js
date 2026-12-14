(function () {
    var people = {};
    window.SUANJING_CONTENT.items.forEach(function (item) {
        if (item.kind !== "MATHEMATICIAN") return;
        people[item.slug] = {
            name: item.title, text: item.summary, image: item.imageUrl,
            achievements: item.points.split("\n"), video: item.videoUrl, videoCaption: item.videoCaption
        };
    });

    var buttons = document.querySelectorAll(".person-btn");
    var nameEl = document.getElementById("person-name");
    var textEl = document.getElementById("person-text");
    var imageEl = document.getElementById("person-image");
    var achievementEl = document.getElementById("person-achievement");

    function render(key) {
        buttons.forEach(function (button) {
            button.setAttribute("aria-pressed", String(button.dataset.person === key));
        });
        var person = people[key];
        nameEl.textContent = person.name;
        textEl.textContent = person.text;
        imageEl.src = person.image;
        imageEl.alt = person.name;
        document.getElementById("portraitCredit").textContent = key === "liye"
            ? "李冶 · AI 辅助创作的现代想象图" : person.name + " · 后世人物形象示意";
        achievementEl.innerHTML = "";
        var heading = document.createElement("h3");
        heading.textContent = "代表成就";
        var list = document.createElement("ul");
        person.achievements.forEach(function (item) {
            var li = document.createElement("li");
            li.textContent = item;
            list.appendChild(li);
        });
        achievementEl.appendChild(heading);
        achievementEl.appendChild(list);
        var more = document.getElementById("person-more");
        if (more) more.setAttribute("href", "person-" + key + ".html");
        var video = document.getElementById("personVideoEl");
        if (video && window.SuanjingVideo && person.video) {
            SuanjingVideo.fill(video, person.video, person.videoCaption);
        }
    }

    buttons.forEach(function (button) {
        button.addEventListener("click", function () {
            buttons.forEach(function (item) { item.classList.remove("active"); });
            button.classList.add("active");
            render(button.dataset.person);
        });
    });

    render("zuchongzhi");

    /* 同步已发布的人物展签。 */
    SuanjingAPI.ready.then(function () {
        if (!SuanjingAPI.state.online) return;
        SuanjingAPI.request("content?kind=mathematician&pageSize=20").then(function (data) {
            data.items.forEach(function (item) {
                if (!people[item.slug]) return;
                people[item.slug].name = item.title;
                people[item.slug].text = item.summary;
                if (item.imageUrl) people[item.slug].image = item.imageUrl;
                if (item.points) {
                    people[item.slug].achievements = item.points.split("\n").filter(function (line) {
                        return line.trim();
                    });
                }
                if (item.videoUrl) people[item.slug].video = item.videoUrl;
                if (item.videoCaption) people[item.slug].videoCaption = item.videoCaption;
            });
            var active = document.querySelector(".person-btn.active");
            render(active ? active.dataset.person : "zuchongzhi");
        }).catch(function () {});
    });
})();
