-- 展项可以挂一条本馆演示短片。地址仍是相对路径，文件放在 assets/video。
ALTER TABLE `content_items`
    ADD COLUMN `videoUrl` VARCHAR(255) NOT NULL DEFAULT '',
    ADD COLUMN `videoCaption` VARCHAR(200) NOT NULL DEFAULT '';
