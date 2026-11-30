/**
 * 画出本馆自己的演示短片，再用 ffmpeg 压成 mp4 / webm。
 * 画面是动画，不是历史影像，也不是人物写真。
 * 用法：在仓库根目录执行  node server/scripts/render-demos.js
 * 只重做一条时： node server/scripts/render-demos.js geyuan
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const W = 640;
const H = 360;
const FPS = 12;
const OUT = path.join(__dirname, "..", "..", "assets", "video");

const PAPER = [247, 236, 208];
const BAND = [232, 214, 176];
const RED = [139, 58, 50];
const GOLD = [198, 161, 91];
const INK = [58, 42, 34];
const CREAM = [251, 246, 232];

function Canvas() {
    this.buf = Buffer.alloc(W * H * 3);
}

Canvas.prototype.fill = function (r, g, b) {
    for (let i = 0; i < this.buf.length; i += 3) {
        this.buf[i] = r;
        this.buf[i + 1] = g;
        this.buf[i + 2] = b;
    }
};

Canvas.prototype.fillRect = function (x, y, w, h, r, g, b) {
    let x0 = x | 0;
    let y0 = y | 0;
    let x1 = (x0 + w) | 0;
    let y1 = (y0 + h) | 0;
    if (x0 < 0) x0 = 0;
    if (y0 < 0) y0 = 0;
    if (x1 > W) x1 = W;
    if (y1 > H) y1 = H;
    for (let yy = y0; yy < y1; yy += 1) {
        let i = (yy * W + x0) * 3;
        for (let xx = x0; xx < x1; xx += 1) {
            this.buf[i] = r;
            this.buf[i + 1] = g;
            this.buf[i + 2] = b;
            i += 3;
        }
    }
};

Canvas.prototype.strokeRect = function (x, y, w, h, r, g, b, t) {
    this.fillRect(x, y, w, t, r, g, b);
    this.fillRect(x, y + h - t, w, t, r, g, b);
    this.fillRect(x, y, t, h, r, g, b);
    this.fillRect(x + w - t, y, t, h, r, g, b);
};

Canvas.prototype.fillCircle = function (cx, cy, rad, r, g, b) {
    const r2 = rad * rad;
    const y0 = Math.max(0, Math.floor(cy - rad));
    const y1 = Math.min(H - 1, Math.ceil(cy + rad));
    for (let y = y0; y <= y1; y += 1) {
        const dy = y + 0.5 - cy;
        const rest = r2 - dy * dy;
        if (rest < 0) continue;
        const dx = Math.sqrt(rest);
        this.fillRect(cx - dx, y, dx * 2, 1, r, g, b);
    }
};

Canvas.prototype.ring = function (cx, cy, rad, thick, r, g, b) {
    const outer = rad * rad;
    const inner = Math.max(0, rad - thick);
    const inner2 = inner * inner;
    const y0 = Math.max(0, Math.floor(cy - rad));
    const y1 = Math.min(H - 1, Math.ceil(cy + rad));
    for (let y = y0; y <= y1; y += 1) {
        const dy = y + 0.5 - cy;
        const rest = outer - dy * dy;
        if (rest < 0) continue;
        const dx = Math.sqrt(rest);
        const restIn = inner2 - dy * dy;
        if (restIn <= 0) {
            this.fillRect(cx - dx, y, dx * 2, 1, r, g, b);
            continue;
        }
        const dxIn = Math.sqrt(restIn);
        this.fillRect(cx - dx, y, dx - dxIn, 1, r, g, b);
        this.fillRect(cx + dxIn, y, dx - dxIn, 1, r, g, b);
    }
};

Canvas.prototype.fillPolygon = function (points, r, g, b) {
    let minY = H;
    let maxY = 0;
    for (let i = 0; i < points.length; i += 1) {
        if (points[i].y < minY) minY = points[i].y;
        if (points[i].y > maxY) maxY = points[i].y;
    }
    const y0 = Math.max(0, Math.floor(minY));
    const y1 = Math.min(H - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y += 1) {
        const xs = [];
        for (let i = 0; i < points.length; i += 1) {
            const a = points[i];
            const c = points[(i + 1) % points.length];
            const yScan = y + 0.5;
            if ((a.y <= yScan && c.y > yScan) || (c.y <= yScan && a.y > yScan)) {
                const t = (yScan - a.y) / (c.y - a.y);
                xs.push(a.x + t * (c.x - a.x));
            }
        }
        xs.sort(function (m, n) { return m - n; });
        for (let k = 0; k + 1 < xs.length; k += 2) {
            this.fillRect(xs[k], y, xs[k + 1] - xs[k], 1, r, g, b);
        }
    }
};

Canvas.prototype.strokePolygon = function (points, r, g, b, step) {
    const gap = step || 2;
    for (let i = 0; i < points.length; i += 1) {
        const a = points[i];
        const c = points[(i + 1) % points.length];
        const dist = Math.hypot(c.x - a.x, c.y - a.y);
        const n = Math.max(1, Math.ceil(dist / gap));
        for (let s = 0; s <= n; s += 1) {
            const t = s / n;
            this.fillCircle(a.x + (c.x - a.x) * t, a.y + (c.y - a.y) * t, 1.4, r, g, b);
        }
    }
};

function paper() {
    const canvas = new Canvas();
    canvas.fill(PAPER[0], PAPER[1], PAPER[2]);
    canvas.fillRect(0, 0, W, 42, BAND[0], BAND[1], BAND[2]);
    canvas.fillRect(0, 42, W, 3, GOLD[0], GOLD[1], GOLD[2]);
    canvas.fillRect(0, H - 46, W, 46, CREAM[0], CREAM[1], CREAM[2]);
    canvas.fillRect(0, H - 46, W, 2, GOLD[0], GOLD[1], GOLD[2]);
    return canvas;
}

function smooth(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return t * t * (3 - 2 * t);
}

function between(time, a, b) {
    return smooth((time - a) / (b - a));
}

function polygon(n, cx, cy, radius) {
    const points = [];
    for (let i = 0; i < n; i += 1) {
        const angle = -Math.PI / 2 + (Math.PI * 2 * i) / n;
        points.push({ x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) });
    }
    return points;
}

const FONT = {
    "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
    "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
    "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
    "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
    "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
    "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
    ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"]
};

function drawDigits(canvas, text, x, y, scale, color) {
    let cursor = x;
    const s = String(text);
    for (let i = 0; i < s.length; i += 1) {
        const rows = FONT[s[i]];
        if (!rows) {
            cursor += 4 * scale;
            continue;
        }
        for (let row = 0; row < rows.length; row += 1) {
            for (let col = 0; col < rows[row].length; col += 1) {
                if (rows[row][col] === "1") {
                    canvas.fillRect(cursor + col * scale, y + row * scale, scale, scale, color[0], color[1], color[2]);
                }
            }
        }
        cursor += (rows[0].length + 1) * scale;
    }
}

function drawGeyuan(canvas, time) {
    const sidesList = [6, 12, 24, 48, 96];
    const sides = sidesList[Math.min(sidesList.length - 1, Math.floor(time / 2))];
    const cx = 230;
    const cy = 188;
    const radius = 112;
    canvas.ring(cx, cy, radius, 3, GOLD[0], GOLD[1], GOLD[2]);
    const points = polygon(sides, cx, cy, radius - 2);
    canvas.fillPolygon(points, 214, 170, 160);
    canvas.strokePolygon(points, RED[0], RED[1], RED[2], sides > 40 ? 3 : 2);
    const approx = sides * Math.sin(Math.PI / sides);
    return "正" + sides + "边形    估算 π ≈ " + approx.toFixed(3);
}

function drawGougu(canvas, time) {
    const a = 3 + 3 * Math.sin((time / 10) * Math.PI * 2);
    const b = 4;
    const c = Math.sqrt(a * a + b * b);
    const scale = 22;
    const x0 = 150;
    const y0 = 270;
    const x1 = x0 + b * scale;
    const y1 = y0 - a * scale;
    canvas.fillPolygon([
        { x: x0, y: y0 },
        { x: x0, y: y1 },
        { x: x1, y: y0 }
    ], 214, 176, 164);
    canvas.strokePolygon([
        { x: x0, y: y0 },
        { x: x0, y: y1 },
        { x: x1, y: y0 }
    ], RED[0], RED[1], RED[2], 1.2);
    const mark = 16;
    canvas.strokeRect(x0, y0 - mark, mark, mark, RED[0], RED[1], RED[2], 2);
    const aText = (Math.round(a * 10) / 10).toFixed(1);
    const cText = (Math.round(c * 10) / 10).toFixed(1);
    return "勾 " + aText + "    股 " + b.toFixed(1) + "    弦 " + cText;
}

function pascalRow(n) {
    const row = [];
    let value = 1;
    for (let k = 0; k <= n; k += 1) {
        row.push(value);
        value = value * (n - k) / (k + 1);
    }
    return row;
}

function drawYanghui(canvas, time) {
    const shown = Math.min(8, Math.floor(time / 1.1) + 1);
    const cell = 36;
    for (let n = 0; n < shown; n += 1) {
        const row = pascalRow(n);
        const y = 62 + n * 28;
        const totalW = row.length * cell;
        const xStart = (W - totalW) / 2;
        for (let k = 0; k < row.length; k += 1) {
            const x = xStart + k * cell;
            canvas.fillRect(x + 4, y, cell - 8, 24, CREAM[0], CREAM[1], CREAM[2]);
            canvas.strokeRect(x + 4, y, cell - 8, 24, GOLD[0], GOLD[1], GOLD[2], 1);
            const text = String(row[k]);
            const width = text.length * 4 * 2;
            drawDigits(canvas, text, x + (cell - width) / 2, y + 5, 2, RED);
        }
    }
    return "已画出 " + shown + " 行";
}

function bead(canvas, x, y, active) {
    canvas.fillCircle(x, y, 8, active ? RED[0] : 214, active ? RED[1] : 196, active ? RED[2] : 168);
    canvas.ring(x, y, 8, 1.4, INK[0], INK[1], INK[2]);
}

function drawSuanpan(canvas, time) {
    canvas.fillRect(70, 62, 500, 230, 120, 72, 48);
    canvas.fillRect(86, 76, 468, 202, 236, 214, 176);
    canvas.fillRect(86, 148, 468, 8, GOLD[0], GOLD[1], GOLD[2]);
    const rods = [150, 250, 350, 450];
    rods.forEach(function (x) {
        canvas.fillRect(x - 2, 84, 4, 184, INK[0], INK[1], INK[2]);
    });
    let onesLower = 0;
    let onesUpper = 0;
    let tensLower = 0;
    if (time < 2) {
        onesLower = 0;
    } else if (time < 3.4) {
        onesLower = 3 * between(time, 2, 3.4);
    } else if (time < 5.2) {
        onesLower = 3;
    } else if (time < 6.6) {
        onesLower = 3;
        onesUpper = between(time, 5.2, 6.6);
    } else if (time < 8) {
        onesLower = 3;
        onesUpper = 1;
    } else if (time < 9.4) {
        const t = between(time, 8, 9.4);
        onesLower = 3 * (1 - t);
        onesUpper = 1 - t;
        tensLower = t;
    } else {
        tensLower = 1;
    }
    function column(x, lowerCount, upperCount) {
        for (let i = 0; i < 2; i += 1) {
            const away = 96 + (1 - i) * 20;
            const home = 132 - i * 20;
            const amount = i === 0 ? Math.max(0, Math.min(1, upperCount)) : 0;
            const y = away + (home - away) * amount;
            bead(canvas, x, y, amount > 0.55);
        }
        for (let i = 0; i < 5; i += 1) {
            const amount = Math.max(0, Math.min(1, lowerCount - i));
            const home = 168 + i * 16;
            const away = 268 - (4 - i) * 16;
            const y = away + (home - away) * amount;
            bead(canvas, x, y, amount > 0.55);
        }
    }
    column(rods[0], 0, 0);
    column(rods[1], 0, 0);
    column(rods[2], tensLower, 0);
    column(rods[3], onesLower, onesUpper);
    let label = "清盘，读数 0";
    if (time >= 2 && time < 5.2) label = "拨入三颗下珠，读数 3";
    else if (time >= 5.2 && time < 8) label = "上珠靠梁当五，读数 8";
    else if (time >= 8) label = "满十进一，读数 10";
    return label;
}

function drawDayan(canvas, time) {
    const boxes = [
        { x: 70, y: 78, title: "左上 · 天元" },
        { x: 340, y: 78, title: "右上 · 奇" },
        { x: 70, y: 190, title: "左下" },
        { x: 340, y: 190, title: "右下 · 定" }
    ];
    const order = [1, 3, 0, 2];
    const active = order[Math.min(3, Math.floor(time / 2.5))];
    boxes.forEach(function (box, index) {
        const on = index === active;
        canvas.fillRect(box.x, box.y, 220, 78, on ? 232 : CREAM[0], on ? 196 : CREAM[1], on ? 184 : CREAM[2]);
        canvas.strokeRect(box.x, box.y, 220, 78, on ? RED[0] : GOLD[0], on ? RED[1] : GOLD[1], on ? RED[2] : GOLD[2], on ? 4 : 2);
    });
    return boxes[active].title;
}

function drawSiyuan(canvas, time) {
    canvas.ring(320, 176, 36, 3, GOLD[0], GOLD[1], GOLD[2]);
    const marks = [
        { x: 320, y: 96, t: 0.4 },
        { x: 320, y: 250, t: 2.2 },
        { x: 210, y: 176, t: 4.0 },
        { x: 430, y: 176, t: 5.8 }
    ];
    marks.forEach(function (mark) {
        const grow = between(time, mark.t, mark.t + 0.8);
        if (grow <= 0) return;
        canvas.fillCircle(mark.x, mark.y, 8 + 10 * grow, RED[0], RED[1], RED[2]);
    });
    if (time < 2.2) return "天元";
    if (time < 4) return "天元、地元";
    if (time < 5.8) return "天元、地元、人元";
    return "天、地、人、物";
}

function drawRods(canvas) {
    canvas.fillRect(90, 150, 150, 10, RED[0], RED[1], RED[2]);
    canvas.fillRect(90, 176, 150, 10, RED[0], RED[1], RED[2]);
    for (let i = 0; i < 3; i += 1) {
        canvas.fillRect(360 + i * 28, 120, 10, 120, RED[0], RED[1], RED[2]);
    }
    return "十位横式为二，个位纵式为三";
}

function drawHaidao(canvas, time) {
    const grow = between(time, 0.4, 4.5);
    canvas.fillRect(40, 250, 560, 4, GOLD[0], GOLD[1], GOLD[2]);
    canvas.fillPolygon([
        { x: 500, y: 78 },
        { x: 560, y: 168 },
        { x: 440, y: 168 }
    ], 214, 176, 164);
    canvas.strokePolygon([
        { x: 500, y: 78 },
        { x: 560, y: 168 },
        { x: 440, y: 168 }
    ], RED[0], RED[1], RED[2], 2);
    canvas.fillRect(150, 150, 6, 100, RED[0], RED[1], RED[2]);
    canvas.fillRect(300, 150, 6, 100, RED[0], RED[1], RED[2]);
    function sight(x, y) {
        const x2 = x + (500 - x) * grow;
        const y2 = y + (78 - y) * grow;
        const steps = 24;
        for (let i = 0; i < steps; i += 2) {
            const t = i / steps;
            canvas.fillCircle(x + (x2 - x) * t, y + (y2 - y) * t, 2, INK[0], INK[1], INK[2]);
        }
    }
    sight(120, 250);
    sight(250, 250);
    return "前表、后表，遥望岛峰";
}

function drawTianyuan(canvas, time) {
    canvas.ring(250, 188, 78, 4, GOLD[0], GOLD[1], GOLD[2]);
    canvas.ring(250, 188, 78 + 6 * Math.sin(time * 2), 2, RED[0], RED[1], RED[2]);
    const appear = between(time, 1.2, 2.4);
    canvas.fillCircle(250, 188, 16 * appear, RED[0], RED[1], RED[2]);
    return appear > 0.2 ? "天元一，表示未知数" : "圆城示意";
}

function drawHuarong(canvas, time) {
    const originX = 196;
    const originY = 64;
    const cell = 52;
    canvas.fillRect(originX - 8, originY - 8, cell * 4 + 16, cell * 5 + 16, 120, 72, 48);
    for (let y = 0; y < 5; y += 1) {
        for (let x = 0; x < 4; x += 1) {
            canvas.fillRect(originX + x * cell + 2, originY + y * cell + 2, cell - 4, cell - 4, 236, 220, 186);
        }
    }
    const slide = between(time, 2.2, 4.2);
    const pieces = [
        { x: 0, y: 0, w: 1, h: 2, color: [74, 108, 96] },
        { x: 1, y: 0, w: 2, h: 2, color: RED },
        { x: 3, y: 0, w: 1, h: 2, color: [70, 96, 130] },
        { x: 0, y: 2, w: 1, h: 2, color: [122, 90, 58] },
        { x: 1, y: 2, w: 2, h: 1, color: [150, 84, 72] },
        { x: 3, y: 2, w: 1, h: 2, color: [108, 108, 64] },
        { x: 1, y: 3 + slide, w: 1, h: 1, color: [176, 132, 72] },
        { x: 2, y: 3, w: 1, h: 1, color: [176, 132, 72] },
        { x: 0, y: 4, w: 1, h: 1, color: [176, 132, 72] },
        { x: 3, y: 4, w: 1, h: 1, color: [176, 132, 72] }
    ];
    pieces.forEach(function (piece) {
        const x = originX + piece.x * cell + 5;
        const y = originY + piece.y * cell + 5;
        canvas.fillRect(x, y, piece.w * cell - 10, piece.h * cell - 10, piece.color[0], piece.color[1], piece.color[2]);
    });
    return slide > 0.05 && slide < 1 ? "小卒滑进下方空格" : "横刀立马开局";
}

const SCENES = [
    {
        id: "geyuan",
        seconds: 10,
        title: "割圆术",
        caption: "本馆制作的演示。圆内接正多边形从 6 边逐次加倍到 96 边。旁边的圆周率用现代公式估算，只为看出误差变小。这不是刘徽的算筹原图，也不是已经失传的《缀术》。",
        draw: drawGeyuan
    },
    {
        id: "gougu",
        seconds: 10,
        title: "勾股",
        caption: "本馆制作的演示。勾变化时，弦长按勾股关系跟着变。图形是本馆画的，不是《周髀算经》或《九章算术》的书影。",
        draw: drawGougu
    },
    {
        id: "yanghui",
        seconds: 10,
        title: "杨辉三角",
        caption: "本馆制作的演示。每一数由肩上左右两数相加得到。杨辉写明此术贾宪已用。本片不是宋版书影，也不把这张表说成杨辉的发明。",
        draw: drawYanghui
    },
    {
        id: "suanpan",
        seconds: 11,
        title: "算盘",
        caption: "本馆制作的演示。上珠一颗当五，下珠一颗当一，靠梁才计数。短片里依次拨出 3、8，再进位成 10。算盘晚于算筹，不是汉代算经里的工具。",
        draw: drawSuanpan
    },
    {
        id: "dayan",
        seconds: 10,
        title: "大衍求一术位置",
        caption: "本馆制作的演示。四个格子只标出《数书九章》术文里的右上、右下、左上、左下。这不是一道大衍题的完整演算。",
        draw: drawDayan
    },
    {
        id: "siyuan",
        seconds: 8,
        title: "四元",
        caption: "本馆制作的演示。天、地、人、物四个方位用来记住四元的名称。筹算的真实布式比这张图密。本片不是《四元玉鉴》的版式。",
        draw: drawSiyuan
    },
    {
        id: "rods",
        seconds: 8,
        title: "算筹",
        caption: "本馆制作的演示。个位用纵式、十位用横式，画面上是二十三。这不是出土算筹的照片。",
        draw: drawRods
    },
    {
        id: "haidao",
        seconds: 8,
        title: "海岛",
        caption: "本馆制作的演示。两根表遥望海岛，帮助看前表、后表和视线。比例是为了放进画面，不是按一百二十三步画的实测图。",
        draw: drawHaidao
    },
    {
        id: "tianyuan",
        seconds: 8,
        title: "天元",
        caption: "本馆制作的演示。圆城和“天元一”只说明李冶用天元表示未知数。没有使用想象画像，也不是金元刻本上的插图。",
        draw: drawTianyuan
    },
    {
        id: "huarong",
        seconds: 8,
        title: "华容道",
        caption: "本馆制作的演示。华容道是滑块益智游戏：棋子滑进空格。它不是任何一部算经的题目，画面上也不是历史肖像。",
        draw: drawHuarong
    }
];

function assTime(seconds) {
    const cs = Math.max(0, Math.round(seconds * 100));
    const s = Math.floor(cs / 100);
    const centi = cs % 100;
    const m = Math.floor(s / 60);
    const ss = s % 60;
    return "0:" + String(m).padStart(2, "0") + ":" + String(ss).padStart(2, "0") + "." + String(centi).padStart(2, "0");
}

function vttTime(seconds) {
    const ms = Math.max(0, Math.round(seconds * 1000));
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const ss = s % 60;
    const mmm = ms % 1000;
    return "00:" + String(m).padStart(2, "0") + ":" + String(ss).padStart(2, "0") + "." + String(mmm).padStart(3, "0");
}

function findFont() {
    const candidates = [
        "/usr/share/fonts/truetype/wqy/wqy-microhei.ttc",
        "/usr/share/fonts/truetype/droid/DroidSansFallbackFull.ttf",
        "C:\\Windows\\Fonts\\msyh.ttc",
        "C:\\Windows\\Fonts\\msyh.ttf",
        "C:\\Windows\\Fonts\\simsun.ttc",
        "/System/Library/Fonts/PingFang.ttc",
        "/System/Library/Fonts/STHeiti Light.ttc"
    ];
    for (let i = 0; i < candidates.length; i += 1) {
        if (fs.existsSync(candidates[i])) return candidates[i];
    }
    return "";
}

function writeAss(file, scene, fontName) {
    const lines = [
        "\uFEFF[Script Info]",
        "ScriptType: v4.00+",
        "PlayResX: 640",
        "PlayResY: 360",
        "WrapStyle: 2",
        "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        "Style: Top," + fontName + ",26,&H00222A3A,&H000000FF,&H00B4D6E8,&H00000000,0,0,0,0,100,100,0,0,1,0,0,8,12,12,8,1",
        "Style: Stage," + fontName + ",24,&H00323A8B,&H000000FF,&H00E8F6FB,&H00000000,0,0,0,0,100,100,0,0,1,0,0,2,18,18,12,1",
        "",
        "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
        "Dialogue: 0," + assTime(0) + "," + assTime(scene.seconds) + ",Top,,0,0,0,,本馆制作的演示"
    ];
    const frames = Math.round(scene.seconds * FPS);
    let previous = "";
    let start = 0;
    for (let frame = 0; frame <= frames; frame += 1) {
        const time = frame / FPS;
        const canvas = paper();
        const label = frame === frames ? previous : scene.draw(canvas, Math.min(time, scene.seconds - 0.001));
        if (frame === 0) {
            previous = label;
            start = 0;
        } else if (label !== previous) {
            lines.push("Dialogue: 0," + assTime(start) + "," + assTime(time) + ",Stage,,0,0,0,," + previous);
            previous = label;
            start = time;
        }
    }
    if (previous) {
        lines.push("Dialogue: 0," + assTime(start) + "," + assTime(scene.seconds) + ",Stage,,0,0,0,," + previous);
    }
    fs.writeFileSync(file, lines.join("\n"), "utf8");
}

function writeVtt(file, scene) {
    const body = [
        "WEBVTT",
        "",
        "NOTE 本馆制作的演示，不是历史影像。画面下方的数字已经印在短片上。",
        "",
        vttTime(0) + " --> " + vttTime(scene.seconds),
        scene.caption,
        ""
    ];
    fs.writeFileSync(file, body.join("\n"), "utf8");
}

function runFfmpeg(args) {
    const result = spawnSync("ffmpeg", args, { stdio: "inherit" });
    if (result.error) {
        console.error("没有找到 ffmpeg，无法压片。请先安装 ffmpeg。");
        process.exit(1);
    }
    if (result.status !== 0) process.exit(result.status || 1);
}

function fontFamily(file) {
    const base = path.basename(file).toLowerCase();
    if (base.indexOf("microhei") !== -1 || base.indexOf("wqy") !== -1) return "WenQuanYi Micro Hei";
    if (base.indexOf("droid") !== -1) return "Droid Sans Fallback";
    if (base.indexOf("msyh") !== -1) return "Microsoft YaHei";
    if (base.indexOf("simsun") !== -1) return "SimSun";
    if (base.indexOf("pingfang") !== -1) return "PingFang SC";
    if (base.indexOf("heiti") !== -1) return "STHeiti";
    return "Sans";
}

function renderScene(scene, fontFile) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "suanjing-" + scene.id + "-"));
    const frames = Math.round(scene.seconds * FPS);
    process.stdout.write("正在绘制「" + scene.title + "」共 " + frames + " 帧……\n");
    for (let frame = 0; frame < frames; frame += 1) {
        const canvas = paper();
        scene.draw(canvas, frame / FPS);
        const header = Buffer.from("P6\n" + W + " " + H + "\n255\n");
        const name = path.join(dir, "frame" + String(frame).padStart(4, "0") + ".ppm");
        fs.writeFileSync(name, Buffer.concat([header, canvas.buf]));
    }
    writeAss(path.join(dir, "labels.ass"), scene, fontFamily(fontFile));
    fs.copyFileSync(fontFile, path.join(dir, path.basename(fontFile)));
    const mp4 = path.join(OUT, scene.id + ".mp4");
    const webm = path.join(OUT, scene.id + ".webm");
    const poster = path.join(OUT, scene.id + "-poster.jpg");
    const vfFix = spawnSync("ffmpeg", [
        "-y", "-hide_banner", "-loglevel", "error",
        "-framerate", String(FPS), "-start_number", "0", "-i", "frame%04d.ppm",
        "-vf", "subtitles=labels.ass:fontsdir=.",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "30", "-preset", "veryfast",
        "-movflags", "+faststart", "-an", mp4
    ], { cwd: dir, stdio: "inherit" });
    if (vfFix.status !== 0) {
        console.error("压片失败：" + scene.id);
        process.exit(vfFix.status || 1);
    }
    runFfmpeg([
        "-y", "-hide_banner", "-loglevel", "error", "-i", mp4,
        "-c:v", "libvpx-vp9", "-crf", "40", "-b:v", "0", "-cpu-used", "5", "-deadline", "realtime",
        "-an", "-row-mt", "1", webm
    ]);
    runFfmpeg([
        "-y", "-hide_banner", "-loglevel", "error", "-ss", "1.2", "-i", mp4,
        "-frames:v", "1", "-q:v", "3", poster
    ]);
    writeVtt(path.join(OUT, scene.id + ".vtt"), scene);
    fs.rmSync(dir, { recursive: true, force: true });
    const size = fs.statSync(mp4).size;
    process.stdout.write("已写出 " + scene.id + ".mp4（" + Math.round(size / 1024) + " KB）\n");
}

function main() {
    if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
    const font = findFont();
    if (!font) {
        console.error("没有找到中文字体，无法在短片上写「本馆制作的演示」。");
        process.exit(1);
    }
    const only = process.argv[2];
    const chosen = SCENES.filter(function (scene) { return !only || scene.id === only; });
    if (!chosen.length) {
        console.error("没有这条短片：" + only);
        process.exit(1);
    }
    chosen.forEach(function (scene) { renderScene(scene, font); });
    const catalog = SCENES.map(function (scene) {
        return {
            id: scene.id,
            title: scene.title,
            file: "assets/video/" + scene.id + ".mp4",
            caption: scene.caption,
            source: "本馆用页面上的同一套示意画出来，再用 ffmpeg 压片。不是史料影像。"
        };
    });
    fs.writeFileSync(path.join(OUT, "catalog.json"), JSON.stringify(catalog, null, 2) + "\n", "utf8");
    console.log("演示短片已放到 assets/video。");
}

main();
