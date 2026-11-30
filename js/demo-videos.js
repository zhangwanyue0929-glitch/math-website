/**
 * 把 assets/video 里的演示短片放进页面。
 * mp4、webm、海报和中文字幕用同一组文件名，方便静态页面直接写死，也方便后台只改 mp4 地址。
 */
(function (global) {
    function filesOf(mp4) {
        var stem = String(mp4 || "").replace(/\.mp4$/i, "");
        return {
            mp4: stem + ".mp4",
            webm: stem + ".webm",
            poster: stem + "-poster.jpg",
            vtt: stem + ".vtt"
        };
    }

    function fill(video, mp4, caption) {
        if (!video || !mp4) return;
        var files = filesOf(mp4);
        var mp4El = video.querySelector("source[type='video/mp4']");
        var webmEl = video.querySelector("source[type='video/webm']");
        var track = video.querySelector("track");
        var same = mp4El && mp4El.getAttribute("src") === files.mp4;
        if (!same) {
            if (webmEl) webmEl.setAttribute("src", files.webm);
            if (mp4El) mp4El.setAttribute("src", files.mp4);
            video.setAttribute("poster", files.poster);
            if (track) track.setAttribute("src", files.vtt);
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
        var files = filesOf(mp4);
        var figure = document.createElement("figure");
        figure.className = "demo-video";
        var video = document.createElement("video");
        video.controls = true;
        video.setAttribute("playsinline", "");
        video.preload = "metadata";
        video.setAttribute("poster", files.poster);
        video.setAttribute("aria-label", caption || "本馆制作的演示");
        var webm = document.createElement("source");
        webm.src = files.webm;
        webm.type = "video/webm";
        var mp4El = document.createElement("source");
        mp4El.src = files.mp4;
        mp4El.type = "video/mp4";
        var track = document.createElement("track");
        track.kind = "captions";
        track.srclang = "zh-CN";
        track.label = "中文";
        track.src = files.vtt;
        video.appendChild(webm);
        video.appendChild(mp4El);
        video.appendChild(track);
        var cap = document.createElement("figcaption");
        cap.textContent = caption || "本馆制作的演示。";
        figure.appendChild(video);
        figure.appendChild(cap);
        container.appendChild(figure);
    }

    global.SuanjingVideo = {
        filesOf: filesOf,
        fill: fill,
        mount: mount
    };
})(window);
