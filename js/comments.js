/**
 * 展项页底部的留言。
 * 游客只看已通过的留言；发表要登录。全馆留言板仍在 board.html，不带展项编号。
 */
(function (global) {
    function bind(host, kind, slug) {
        if (!host || !kind || !slug) return;
        SuanjingUI.clear(host);
        host.className = "exhibit-comments";
        host.appendChild(SuanjingUI.el("h2", "", "本页留言"));
        var notice = SuanjingUI.el("p", "notice");
        notice.hidden = true;
        var form = document.createElement("form");
        form.className = "panel stack-form";
        form.hidden = true;
        var label = document.createElement("label");
        label.className = "field";
        label.appendChild(document.createTextNode("留言"));
        var area = document.createElement("textarea");
        area.maxLength = 300;
        area.required = true;
        label.appendChild(area);
        var errorNode = SuanjingUI.el("p", "form-error");
        errorNode.setAttribute("role", "alert");
        var button = SuanjingUI.el("button", "btn", "提交留言");
        button.type = "submit";
        form.appendChild(label);
        form.appendChild(errorNode);
        form.appendChild(button);
        var list = SuanjingUI.el("div", "card-list gap-top");
        host.appendChild(notice);
        host.appendChild(form);
        host.appendChild(list);

        function draw(items) {
            SuanjingUI.clear(list);
            if (!items.length) {
                list.appendChild(SuanjingUI.el("p", "", "还没有公开的留言。"));
                return;
            }
            items.forEach(function (item) {
                var card = SuanjingUI.el("article", "message-card");
                card.appendChild(SuanjingUI.el("h3", "", item.author));
                card.appendChild(SuanjingUI.el("p", "", item.content));
                if (item.reply) card.appendChild(SuanjingUI.el("p", "", "馆方回复：" + item.reply));
                card.appendChild(SuanjingUI.el("p", "help", SuanjingUI.formatTime(item.createdAt)));
                list.appendChild(card);
            });
        }

        function load() {
            var path = "messages?kind=" + encodeURIComponent(kind) + "&slug=" + encodeURIComponent(slug) + "&pageSize=20";
            SuanjingAPI.request(path).then(function (data) {
                draw(data.items);
            }).catch(function (error) {
                SuanjingUI.offlineNotice(notice, error.message);
            });
        }

        SuanjingAPI.ready.then(function () {
            if (!SuanjingAPI.state.online) {
                SuanjingUI.offlineNotice(notice, "留言需要连接本馆服务器。离线时仍可阅读本页展陈。");
                return;
            }
            if (!SuanjingAPI.state.user) {
                SuanjingUI.offlineNotice(notice, "游客可以阅读已通过的留言。登录后才能发表。");
                var file = location.pathname.split("/").pop() || "index.html";
                var login = document.createElement("a");
                login.className = "btn btn-ghost";
                login.href = "login.html?next=" + encodeURIComponent(file);
                login.textContent = "去登录";
                notice.appendChild(document.createTextNode(" "));
                notice.appendChild(login);
            } else {
                form.hidden = false;
                SuanjingUI.offlineNotice(notice, "发表后需要管理员审核，通过后才会出现在本页。");
            }
            load();
        });

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            errorNode.textContent = "";
            SuanjingAPI.request("messages", {
                method: "POST",
                body: { content: area.value.trim(), kind: kind, slug: slug }
            }).then(function (data) {
                area.value = "";
                errorNode.textContent = data.notice || "已提交。";
            }).catch(function (error) {
                errorNode.textContent = error.message;
            });
        });
    }

    var host = document.getElementById("exhibitComments");
    if (host && host.getAttribute("data-kind") && host.getAttribute("data-slug")) {
        bind(host, host.getAttribute("data-kind"), host.getAttribute("data-slug"));
    }

    global.SuanjingComments = { bind: bind };
})(window);
