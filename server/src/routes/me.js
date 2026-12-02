const express = require("express");
const { prisma } = require("../db");
const { pageQuery, paged, publicMessage, isPassword } = require("../lib/http");
const { hashText, checkText } = require("../lib/passwords");
const { asyncRoute, requireLogin } = require("../middleware/security");

const router = express.Router();
router.use(requireLogin);

router.get("/messages", asyncRoute(async function (req, res) {
    const paging = pageQuery(req.query, 6);
    const where = { userId: req.user.id };
    const total = await prisma.message.count({ where: where });
    const rows = await prisma.message.findMany({
        where: where,
        include: { user: true, exhibit: true },
        orderBy: { createdAt: "desc" },
        skip: paging.skip,
        take: paging.pageSize
    });
    res.json(paged(rows.map(publicMessage), total, paging.page, paging.pageSize));
}));

// 改密码必须带旧密码。新密码规则和注册一样。
router.post("/password", asyncRoute(async function (req, res) {
    const oldPassword = String(req.body.oldPassword || "");
    const newPassword = String(req.body.newPassword || "");
    if (!await checkText(oldPassword, req.user.passwordHash)) {
        return res.status(400).json({ error: "原密码不正确。" });
    }
    if (!isPassword(newPassword)) {
        return res.status(400).json({ error: "新密码至少 8 位，并同时包含字母和数字。" });
    }
    if (oldPassword === newPassword) {
        return res.status(400).json({ error: "新密码不能和原密码相同。" });
    }
    await prisma.user.update({
        where: { id: req.user.id },
        data: { passwordHash: await hashText(newPassword) }
    });
    res.json({ ok: true });
}));

router.get("/puzzle", asyncRoute(async function (req, res) {
    res.json({ best: req.user.puzzleBest });
}));

// 只在比已保存的步数更少时更新。游客进不了这个接口。
router.post("/puzzle", asyncRoute(async function (req, res) {
    const moves = parseInt(req.body.moves, 10);
    if (!moves || moves < 1 || moves > 999) {
        return res.status(400).json({ error: "步数不正确。" });
    }
    const previous = req.user.puzzleBest;
    if (previous != null && moves >= previous) {
        return res.json({ best: previous, improved: false });
    }
    await prisma.user.update({
        where: { id: req.user.id },
        data: { puzzleBest: moves }
    });
    res.json({ best: moves, improved: true });
}));

module.exports = router;
