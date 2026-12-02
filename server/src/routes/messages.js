/**
 * 留言有两种：
 *   不带展项：全馆留言板，contentId 为空。
 *   带 kind 和 slug：某一条展项下的留言。
 * 游客可以读已通过的留言。发表必须登录，公开前要管理员审核。
 */
const express = require("express");
const { prisma } = require("../db");
const { cleanText, pageQuery, paged, publicMessage, kindFromParam, isSlug } = require("../lib/http");
const { asyncRoute, requireLogin } = require("../middleware/security");

const router = express.Router();

async function findExhibit(kindValue, slug) {
    const kind = kindFromParam(kindValue);
    if (!kind || !isSlug(slug)) return { error: "展项地址不正确。", status: 400 };
    const item = await prisma.contentItem.findUnique({
        where: { kind_slug: { kind: kind, slug: slug } }
    });
    if (!item || !item.published) return { error: "没有这条展项。", status: 404 };
    return { item: item };
}

router.get("/", asyncRoute(async function (req, res) {
    const paging = pageQuery(req.query, 5);
    const where = { status: "APPROVED" };
    if (req.query.kind || req.query.slug) {
        const found = await findExhibit(req.query.kind, req.query.slug);
        if (found.error) return res.status(found.status).json({ error: found.error });
        where.contentId = found.item.id;
    } else {
        where.contentId = null;
    }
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

router.post("/", requireLogin, asyncRoute(async function (req, res) {
    const content = cleanText(req.body.content, 300);
    if (content.length < 2) return res.status(400).json({ error: "留言至少 2 个字。" });
    let contentId = null;
    if (req.body.kind || req.body.slug) {
        const found = await findExhibit(req.body.kind, req.body.slug);
        if (found.error) return res.status(found.status).json({ error: found.error });
        contentId = found.item.id;
    }
    const row = await prisma.message.create({
        data: { userId: req.user.id, content: content, contentId: contentId },
        include: { user: true, exhibit: true }
    });
    res.status(201).json({
        message: publicMessage(row),
        notice: "已提交，管理员通过后才会公开。"
    });
}));

module.exports = router;
