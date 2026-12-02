/**
 * 个人中心：收藏、自己的留言、浏览记录。
 * 三个列表都向服务器分页读取，不在浏览器里保存一份副本。
 */
(function () {
    var notice = document.getElementById("profileNotice");
    var panels = {
        fav: { path: "favourites", node: document.getElementById("panel-fav"), page: 1 },
        msg: { path: "me/messages", node: document.getElementById("panel-msg"), page: 1 },
        rec: { path: "records", node: document.getElementById("panel-rec"), page: 1 }
    };

    function show(name) {
        Object.keys(panels).forEach(function (key) {
            var panel = panels[key].node;
            if (panel) panel.hidden = key !== name;
            var tab = document.querySelector("[data-tab='" + key + "']");
            if (tab) tab.setAttribute("aria-selected", key === name ? "true" : "false");
        });
    }

    function draw(key, data) {
        var panel = panels[key].node;
        SuanjingUI.clear(panel);
        var list = SuanjingUI.el("div", "card-list");
        if (!data.items.length) list.appendChild(SuanjingUI.el("p", "", "这里还没有内容。"));
        data.items.forEach(function (item) {
            if (key === "msg") {
                var card = SuanjingUI.el("article", "message-card");
                var where = item.exhibit ? item.exhibit : "全馆留言板";
                card.appendChild(SuanjingUI.el("span", "tag", (SuanjingUI.statusLabel[item.status] || item.status) + " · " + where));
                card.appendChild(SuanjingUI.el("p", "", item.content));
                if (item.reply) card.appendChild(SuanjingUI.el("p", "", "馆方回复：" + item.reply));
                card.appendChild(SuanjingUI.el("p", "help", SuanjingUI.formatTime(item.createdAt)));
                list.appendChild(card);
                return;
            }
            var wrap = SuanjingUI.el("div", "record-row");
            var link = document.createElement("a");
            link.className = "record-card";
            link.href = item.pageUrl || "catalog.html";
            link.appendChild(SuanjingUI.el("span", "tag", SuanjingUI.kindLabel[item.kind] || ""));
            link.appendChild(SuanjingUI.el("h2", "", item.title));
            var when = key === "fav" ? item.favouredAt : item.visitedAt;
            link.appendChild(SuanjingUI.el("p", "help", SuanjingUI.formatTime(when)));
            wrap.appendChild(link);
            if (key === "fav") {
                var cancel = SuanjingUI.el("button", "small-btn", "取消收藏");
                cancel.type = "button";
                cancel.addEventListener("click", function () {
                    SuanjingAPI.request("favourites", {
                        method: "POST",
                        body: { kind: String(item.kind || "").toLowerCase(), slug: item.slug }
                    }).then(function () {
                        load("fav");
                    }).catch(function (error) {
                        SuanjingUI.offlineNotice(notice, error.message);
                    });
                });
                wrap.appendChild(cancel);
            }
            list.appendChild(wrap);
        });
        panel.appendChild(list);
        var pager = SuanjingUI.el("div", "pager");
        SuanjingUI.pager(pager, data.page, data.totalPages, function (next) {
            panels[key].page = next;
            load(key);
        });
        panel.appendChild(pager);
    }

    function load(key) {
        var panel = panels[key];
        SuanjingAPI.request(panel.path + "?page=" + panel.page + "&pageSize=6").then(function (data) {
            draw(key, data);
        }).catch(function (error) {
            SuanjingUI.clear(panel.node);
            panel.node.appendChild(SuanjingUI.el("p", "", error.message));
        });
    }

    document.getElementById("profileTabs").addEventListener("click", function (event) {
        var tab = event.target.closest("[data-tab]");
        if (!tab) return;
        show(tab.getAttribute("data-tab"));
    });

    document.getElementById("passwordForm").addEventListener("submit", function (event) {
        event.preventDefault();
        var errorNode = document.getElementById("passwordError");
        errorNode.textContent = "";
        var next = document.getElementById("newPassword").value;
        if (next !== document.getElementById("newPassword2").value) {
            errorNode.textContent = "两次输入的新密码不一致。";
            return;
        }
        SuanjingAPI.request("me/password", {
            method: "POST",
            body: {
                oldPassword: document.getElementById("oldPassword").value,
                newPassword: next
            }
        }).then(function () {
            document.getElementById("passwordForm").reset();
            SuanjingUI.offlineNotice(notice, "密码已修改。下次请用新密码登录。");
        }).catch(function (error) {
            errorNode.textContent = error.message;
        });
    });

    document.getElementById("logoutBtn").addEventListener("click", function () {
        SuanjingAPI.request("auth/logout", { method: "POST", body: {} }).then(function () {
            location.href = "index.html";
        }).catch(function (error) {
            SuanjingUI.offlineNotice(notice, error.message);
        });
    });

    var passwordForm = document.getElementById("passwordForm");
    passwordForm.hidden = true;

    SuanjingAPI.ready.then(function () {
        if (!SuanjingAPI.state.online) {
            SuanjingUI.offlineNotice(notice, "个人中心需要连接本馆服务器。离线时没有收藏、留言和浏览记录可以读取。");
            return;
        }
        if (!SuanjingAPI.state.user) {
            location.href = "login.html?next=profile.html";
            return;
        }
        var user = SuanjingAPI.state.user;
        passwordForm.hidden = false;
        document.getElementById("who").textContent = user.username + " · " + (user.role === "ADMIN" ? "管理员" : "普通用户");
        if (user.role === "ADMIN") document.getElementById("adminLink").hidden = false;
        SuanjingAPI.request("records/progress").then(function (data) {
            document.getElementById("visitProgress").textContent = "已参观 " + data.visited + " / " + data.total;
        }).catch(function () {});
        show("fav");
        load("fav");
        load("msg");
        load("rec");
    });
})();
