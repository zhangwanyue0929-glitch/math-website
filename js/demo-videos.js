/**
 * 展项短片只使用 mp4 和海报。
 * 不再挂 webm 或 vtt，避免文件不存在时出现 404。
 */
(function (global) {
    function posterOf(mp4) {
        return String(mp4 || "").replace(/\.mp4$/i, "-poster.jpg");
    }

    function fill(video, mp4, caption) {
        if (!video || !mp4) return;
        var webm = video.querySelector("source[type='video/webm']");
        if (webm && webm.parentNode) webm.parentNode.removeChild(webm);
        var track = video.querySelector("track");
        if (track && track.parentNode) track.parentNode.removeChild(track);
        var mp4El = video.querySelector("source[type='video/mp4']");
        if (!mp4El) {
            mp4El = document.createElement("source");
            mp4El.type = "video/mp4";
            video.appendChild(mp4El);
        }
        if (mp4El.getAttribute("src") !== mp4) {
            mp4El.setAttribute("src", mp4);
            video.setAttribute("poster", posterOf(mp4));
            video.load();
        }
        if (caption) video.setAttribute("aria-label", caption);
        var figure = video.parentNode;
        if (figure && caption) {
            var cap = figure.querySelector("figcaption");
            if (cap) cap.textContent = caption;
        }
    }

    function mount(container, mp4, caption) {
        if (!container || !mp4) return;
        var existing = container.querySelector("video");
        if (existing) {
            fill(existing, mp4, caption);
            return;
        }
        var figure = document.createElement("figure");
        figure.className = "demo-video";
        var video = document.createElement("video");
        video.controls = true;
        video.setAttribute("playsinline", "");
        video.preload = "metadata";
        video.setAttribute("poster", posterOf(mp4));
        video.setAttribute("aria-label", caption || "展项影像");
        var source = document.createElement("source");
        source.src = mp4;
        source.type = "video/mp4";
        video.appendChild(source);
        var cap = document.createElement("figcaption");
        cap.textContent = caption || "";
        figure.appendChild(video);
        figure.appendChild(cap);
        container.appendChild(figure);
    }

    global.SuanjingVideo = { fill: fill, mount: mount };
})(window);
