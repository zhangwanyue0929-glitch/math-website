/**
 * 一键把本馆跑起来：检查 Node、准备 MySQL 8、生成 .env、安装依赖、建表、写入展项，再打开浏览器。
 * Windows 双击仓库根目录的「启动.bat」即可；macOS / Linux 执行「启动.sh」。
 *
 * 数据库仍然是 MySQL 8，不换成别的库。
 * 不把 MySQL 安装包放进仓库：Windows 免安装包大约两百多兆，放进 git 后克隆和解压都会变慢。
 * MySQL 8 也没有可以嵌进网页的嵌入式库。
 * 所以这里先用电脑上已经装好的 MySQL 8；确实没有时，再下载官方免安装包到 runtime/（不提交）。
 */
const crypto = require("crypto");
const fs = require("fs");
const net = require("net");
const os = require("os");
const path = require("path");
const readline = require("readline");
const { spawn, spawnSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const SERVER = path.join(ROOT, "server");
const ENV_PATH = path.join(SERVER, ".env");
const ENV_EXAMPLE = path.join(SERVER, ".env.example");
const ROOT_PASS_FILE = path.join(SERVER, ".mysql-root");
const ADMIN_PASS_FILE = path.join(SERVER, ".admin-password");
const RUNTIME = path.join(ROOT, "runtime");
const DB_NAME = "suanjing";
const DB_USER = "suanjing";
const DB_PASS = "suanjing_local";

let portableProcess = null;

function say(text) {
    console.log("[算经千年] " + text);
}

function fail(text) {
    console.error("");
    console.error("[算经千年] " + text);
    console.error("");
    process.exit(1);
}

function sleep(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

function nodeMajor() {
    return parseInt(process.versions.node.split(".")[0], 10);
}

function run(command, args, options) {
    const result = spawnSync(command, args, Object.assign({
        stdio: "inherit",
        cwd: SERVER,
        shell: false
    }, options || {}));
    if (result.error) {
        return { status: 1, error: result.error };
    }
    return { status: result.status == null ? 1 : result.status };
}

function capture(command, args, options) {
    return spawnSync(command, args, Object.assign({
        encoding: "utf8",
        cwd: SERVER
    }, options || {}));
}

function portOpen(port) {
    return new Promise(function (resolve) {
        const socket = net.connect({ host: "127.0.0.1", port: port });
        const done = function (value) {
            socket.removeAllListeners();
            socket.destroy();
            resolve(value);
        };
        socket.setTimeout(800);
        socket.on("connect", function () { done(true); });
        socket.on("timeout", function () { done(false); });
        socket.on("error", function () { done(false); });
    });
}

function readEnvFile(file) {
    if (!fs.existsSync(file)) return {};
    const env = {};
    fs.readFileSync(file, "utf8").split(/\r?\n/).forEach(function (line) {
        const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
        if (!match || match[1].charAt(0) === "#") return;
        let value = match[2];
        if ((value.charAt(0) === '"' && value.charAt(value.length - 1) === '"')
            || (value.charAt(0) === "'" && value.charAt(value.length - 1) === "'")) {
            value = value.slice(1, -1);
        }
        env[match[1]] = value;
    });
    return env;
}

function writeEnvValue(file, key, value) {
    let text = fs.readFileSync(file, "utf8");
    const line = key + '="' + String(value).replace(/"/g, "") + '"';
    const pattern = new RegExp("^" + key + "=.*$", "m");
    if (pattern.test(text)) text = text.replace(pattern, line);
    else text += (text.endsWith("\n") ? "" : "\n") + line + "\n";
    fs.writeFileSync(file, text);
}

function parseDatabaseUrl(url) {
    const match = String(url || "").match(/^mysql:\/\/([^:]+):([^@]*)@([^:/]+):(\d+)\/([^?]+)/);
    if (!match) return null;
    return {
        user: decodeURIComponent(match[1]),
        password: decodeURIComponent(match[2]),
        host: match[3],
        port: Number(match[4]),
        database: match[5]
    };
}

function databaseUrl(port) {
    return "mysql://" + DB_USER + ":" + DB_PASS + "@127.0.0.1:" + port + "/" + DB_NAME;
}

function exists(file) {
    try {
        return fs.existsSync(file);
    } catch (error) {
        return false;
    }
}

function lookFor(names) {
    const found = [];
    function add(file) {
        if (file && exists(file) && found.indexOf(file) === -1) found.push(file);
    }
    if (process.platform === "win32") {
        const roots = [
            process.env.ProgramFiles,
            process.env["ProgramFiles(x86)"],
            "C:\\Program Files",
            "C:\\Program Files (x86)"
        ].filter(Boolean);
        roots.forEach(function (root) {
            ["MySQL Server 8.4", "MySQL Server 8.0", "MySQL Server 8.1", "MySQL Server 8.2", "MySQL Server 8.3"].forEach(function (folder) {
                names.forEach(function (name) {
                    add(path.join(root, "MySQL", folder, "bin", name));
                });
            });
        });
    }
    function walk(dir, depth) {
        if (depth > 4 || !exists(dir)) return;
        let entries = [];
        try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (error) { return; }
        entries.forEach(function (entry) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                if (entry.name === "node_modules" || entry.name === ".git") return;
                walk(full, depth + 1);
                return;
            }
            if (names.indexOf(entry.name) !== -1) add(full);
        });
    }
    walk(path.join(RUNTIME, "mysql"), 0);
    names.forEach(function (name) {
        const probe = capture(process.platform === "win32" ? "where" : "which", [name], { shell: process.platform === "win32" });
        if (probe.status === 0) {
            String(probe.stdout || "").split(/\r?\n/).forEach(function (line) { add(line.trim()); });
        }
    });
    return found;
}

function mysqlBins() {
    return lookFor(process.platform === "win32" ? ["mysql.exe"] : ["mysql"]);
}

function mysqldBins() {
    return lookFor(process.platform === "win32" ? ["mysqld.exe"] : ["mysqld"]);
}

function ask(question) {
    return new Promise(function (resolve) {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
        rl.question(question, function (answer) {
            rl.close();
            resolve(String(answer || "").trim());
        });
    });
}

function clientFile(user, password, host, port) {
    const file = path.join(os.tmpdir(), "suanjing-client-" + process.pid + "-" + user + ".cnf");
    const lines = [
        "[client]",
        "user=" + user,
        "password=" + password,
        "host=" + host,
        "port=" + String(port),
        "protocol=TCP"
    ];
    fs.writeFileSync(file, lines.join("\n") + "\n", { mode: 0o600 });
    return file;
}

function mysqlQuery(mysqlBin, args, sql) {
    const result = capture(mysqlBin, args.concat(["-N", "-B", "--connect-timeout=5", "-e", sql]));
    if (result.status !== 0) return null;
    return String(result.stdout || "").trim();
}

function versionOf(text) {
    const value = String(text || "").split(/\r?\n/)[0].trim();
    if (!value) return "";
    if (/mariadb/i.test(value)) return "";
    if (!/^8\./.test(value)) return "";
    return value;
}

function savedRootPassword() {
    if (process.env.MYSQL_ROOT_PASSWORD) return process.env.MYSQL_ROOT_PASSWORD;
    if (exists(ROOT_PASS_FILE)) return fs.readFileSync(ROOT_PASS_FILE, "utf8").trim();
    return "";
}

function rememberRootPassword(password) {
    if (!password) return;
    fs.writeFileSync(ROOT_PASS_FILE, password + "\n", { mode: 0o600 });
}

async function probeServer(mysqlBin, port) {
    const empty = clientFile("root", "", "127.0.0.1", port);
    let version = versionOf(mysqlQuery(mysqlBin, ["--defaults-extra-file=" + empty], "SELECT VERSION()"));
    fs.unlinkSync(empty);
    if (version) return { port: port, version: version, rootPassword: "" };

    const password = savedRootPassword();
    if (password) {
        const file = clientFile("root", password, "127.0.0.1", port);
        version = versionOf(mysqlQuery(mysqlBin, ["--defaults-extra-file=" + file], "SELECT VERSION()"));
        fs.unlinkSync(file);
        if (version) return { port: port, version: version, rootPassword: password };
    }

    if (process.platform !== "win32") {
        const socket = capture("sudo", ["-n", mysqlBin, "-N", "-B", "-u", "root", "-e", "SELECT VERSION()"]);
        version = versionOf(socket.stdout);
        if (socket.status === 0 && version) return { port: port, version: version, rootPassword: null, sudoSocket: true };
        const plain = capture(mysqlBin, ["-N", "-B", "-u", "root", "-e", "SELECT VERSION()"]);
        version = versionOf(plain.stdout);
        if (plain.status === 0 && version) return { port: port, version: version, rootPassword: null, socket: true };
    }
    return null;
}

function grantSql() {
    return [
        "CREATE DATABASE IF NOT EXISTS " + DB_NAME + " CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;",
        "CREATE USER IF NOT EXISTS '" + DB_USER + "'@'127.0.0.1' IDENTIFIED BY '" + DB_PASS + "';",
        "CREATE USER IF NOT EXISTS '" + DB_USER + "'@'localhost' IDENTIFIED BY '" + DB_PASS + "';",
        "ALTER USER '" + DB_USER + "'@'127.0.0.1' IDENTIFIED BY '" + DB_PASS + "';",
        "ALTER USER '" + DB_USER + "'@'localhost' IDENTIFIED BY '" + DB_PASS + "';",
        "GRANT ALL PRIVILEGES ON " + DB_NAME + ".* TO '" + DB_USER + "'@'127.0.0.1';",
        "GRANT ALL PRIVILEGES ON " + DB_NAME + ".* TO '" + DB_USER + "'@'localhost';",
        "FLUSH PRIVILEGES;"
    ].join(" ");
}

function applyGrants(mysqlBin, info) {
    const sql = grantSql();
    let result;
    if (info.sudoSocket) {
        result = capture("sudo", ["-n", mysqlBin, "-u", "root", "-e", sql]);
    } else if (info.socket && info.rootPassword == null) {
        result = capture(mysqlBin, ["-u", "root", "-e", sql]);
    } else {
        const file = clientFile("root", info.rootPassword || "", "127.0.0.1", info.port);
        result = capture(mysqlBin, ["--defaults-extra-file=" + file, "-e", sql]);
        fs.unlinkSync(file);
    }
    if (result.status !== 0) {
        const detail = (result.stderr || result.stdout || "").trim();
        fail("没能创建数据库或用户。" + (detail ? "\n" + detail : "")
            + "\n如果 root 有密码，请在窗口里输入，或先设置环境变量 MYSQL_ROOT_PASSWORD 再重新双击。");
    }
}

function appUserWorks(mysqlBin, port) {
    const file = clientFile(DB_USER, DB_PASS, "127.0.0.1", port);
    const result = capture(mysqlBin, ["--defaults-extra-file=" + file, "-e", "USE " + DB_NAME + "; SELECT 1"]);
    fs.unlinkSync(file);
    return result.status === 0;
}

// sc query 的状态行在中文 Windows 上仍是 STOPPED / RUNNING。
function windowsServiceState(name) {
    const result = capture("sc", ["query", name], { shell: true });
    const text = String(result.stdout || "") + String(result.stderr || "");
    if (/1060|does not exist|指定的服务未安装/.test(text)) return "";
    if (/STOPPED|已停止/.test(text)) return "stopped";
    if (/RUNNING|正在运行/.test(text)) return "running";
    if (result.status !== 0) return "";
    return "other";
}

// 返回仍然停着的服务名。net start 需要管理员；普通双击失败时不要假装已经启动。
async function startWindowsService() {
    const stopped = [];
    if (process.platform !== "win32") return stopped;
    const names = ["MySQL84", "MySQL80", "MySQL", "MySQL57"];
    for (let i = 0; i < names.length; i += 1) {
        const name = names[i];
        const before = windowsServiceState(name);
        if (!before || before === "running") continue;
        capture("net", ["start", name], { shell: true, stdio: "ignore" });
        const after = windowsServiceState(name);
        if (after === "stopped" || after === "other") stopped.push(name);
    }
    await sleep(1500);
    return stopped;
}

function startLinuxService() {
    if (process.platform !== "linux") return;
    capture("sudo", ["-n", "service", "mysql", "start"], { stdio: "ignore" });
    capture("sudo", ["-n", "systemctl", "start", "mysql"], { stdio: "ignore" });
}

function tryApt() {
    if (process.platform !== "linux") return false;
    say("没有找到 MySQL 8，正在尝试安装系统里的 mysql-server（需要管理员权限）……");
    const update = run("sudo", ["-n", "apt-get", "update"], { cwd: ROOT });
    if (update.status !== 0) return false;
    const install = run("sudo", ["-n", "env", "DEBIAN_FRONTEND=noninteractive", "apt-get", "install", "-y", "mysql-server"], { cwd: ROOT });
    return install.status === 0;
}

function download(url, dest) {
    const http = require("http");
    const https = require("https");
    return new Promise(function (resolve, reject) {
        const lib = url.indexOf("https://") === 0 ? https : http;
        const request = lib.get(url, {
            headers: { "User-Agent": "suanjing-bootstrap" }
        }, function (response) {
            if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
                response.resume();
                const next = new URL(response.headers.location, url).href;
                resolve(download(next, dest));
                return;
            }
            if (response.statusCode !== 200) {
                response.resume();
                reject(new Error("下载返回 " + response.statusCode + "：" + url));
                return;
            }
            const file = fs.createWriteStream(dest);
            response.pipe(file);
            file.on("finish", function () { file.close(function () { resolve(); }); });
            file.on("error", reject);
        });
        request.on("error", reject);
    });
}

async function ensurePortable(port) {
    fs.mkdirSync(RUNTIME, { recursive: true });
    let mysqld = mysqldBins()[0];
    if (!mysqld) {
        const isWin = process.platform === "win32";
        const isLinux = process.platform === "linux" && process.arch === "x64";
        if (!isWin && !isLinux) {
            fail("当前系统没有 MySQL 8，自动下载只准备了 Windows 和 64 位 Linux。\n请先安装 MySQL Community Server 8.0：https://dev.mysql.com/downloads/mysql/");
        }
        const urls = isWin
            ? [
                "https://cdn.mysql.com/Downloads/MySQL-8.0/mysql-8.0.40-winx64.zip",
                "https://dev.mysql.com/get/Downloads/MySQL-8.0/mysql-8.0.40-winx64.zip"
            ]
            : [
                "https://cdn.mysql.com/Downloads/MySQL-8.0/mysql-8.0.40-linux-glibc2.28-x86_64.tar.xz",
                "https://dev.mysql.com/get/Downloads/MySQL-8.0/mysql-8.0.40-linux-glibc2.28-x86_64.tar.xz"
            ];
        const archive = path.join(RUNTIME, isWin ? "mysql.zip" : "mysql.tar.xz");
        let saved = false;
        let lastError = null;
        for (let i = 0; i < urls.length; i += 1) {
            say("正在下载 MySQL 8 免安装包（只在本机没有数据库时需要，文件较大）……");
            say(urls[i]);
            try {
                await download(urls[i], archive);
                saved = true;
                break;
            } catch (error) {
                lastError = error;
            }
        }
        if (!saved) {
            fail("MySQL 8 没有下载成功。" + (lastError ? "\n" + lastError.message : "")
                + "\n请自行安装 MySQL Community Server 8.0，并确认服务已经启动：\nhttps://dev.mysql.com/downloads/mysql/\n装好后重新双击「启动.bat」。");
        }
        say("正在解压……");
        fs.mkdirSync(path.join(RUNTIME, "mysql"), { recursive: true });
        const extracted = run("tar", ["-xf", archive, "-C", path.join(RUNTIME, "mysql")], { cwd: ROOT });
        if (extracted.status !== 0) {
            fail("解压 MySQL 失败。如果是 Windows，请确认系统自带的 tar 可用，或先安装 MySQL 官方安装包。");
        }
        mysqld = mysqldBins()[0];
    }
    if (!mysqld) fail("下载已经完成，但没有找到 mysqld。请把 runtime 目录删掉后重试，或改用官方安装包。");

    const base = path.resolve(path.dirname(mysqld), "..");
    const data = path.join(RUNTIME, "mysql-data");
    if (!exists(path.join(data, "mysql"))) {
        say("正在初始化只供本馆使用的数据目录……");
        fs.mkdirSync(data, { recursive: true });
        const init = run(mysqld, [
            "--no-defaults",
            "--initialize-insecure",
            "--basedir=" + base,
            "--datadir=" + data,
            "--console"
        ], { cwd: base });
        if (init.status !== 0) {
            fail("初始化 MySQL 数据目录失败。Windows 上如果提示缺少 VCRUNTIME，请安装 Microsoft Visual C++ 2015–2022 运行库后再双击一次。");
        }
    }
    if (portableProcess) return mysqld;
    say("正在启动本机的 MySQL 8（只监听 127.0.0.1:" + port + "）……");
    portableProcess = spawn(mysqld, [
        "--no-defaults",
        "--basedir=" + base,
        "--datadir=" + data,
        "--port=" + String(port),
        "--bind-address=127.0.0.1",
        "--mysqlx=0",
        "--console"
    ], { cwd: base, stdio: "ignore" });
    portableProcess.on("exit", function () { portableProcess = null; });
    const started = Date.now();
    while (Date.now() - started < 90000) {
        if (await portOpen(port)) return mysqld;
        if (portableProcess == null) break;
        await sleep(500);
    }
    fail("MySQL 没有在 " + port + " 端口起来。请看上方说明，或安装官方的 MySQL 8 服务后再试。");
    return mysqld;
}

async function confirmPortableDownload(stoppedServices) {
    if (!stoppedServices.length) return true;
    const name = stoppedServices.join("、");
    say("本机已经安装了 MySQL 服务（" + name + "），但服务是停止的。");
    say("当前这个窗口没有管理员权限，所以没能把它启动。请先任选一种办法：");
    say("1. 在「启动.bat」上右键，选择「以管理员身份运行」。");
    say("2. 按 Win+R，输入 services.msc，在「服务」里找到 " + stoppedServices[0] + "，点「启动」。");
    say("做完后重新双击「启动.bat」。不必下载另一份数据库。");
    if (!process.stdin.isTTY) {
        fail("没有交互窗口，不会自动下载大约 200MB 的免安装包。请先启动 " + stoppedServices[0] + "。");
    }
    const answer = await ask("仍要下载大约 200MB 的免安装 MySQL 吗？输入 y 继续，直接回车则退出 [y/N]：");
    if (!/^y(es)?$/i.test(answer)) {
        fail("已取消下载。请先按上面的说明启动 " + stoppedServices[0] + "，再双击一次。");
    }
    return true;
}

async function ensureMysql() {
    let bins = mysqlBins();
    const stoppedServices = await startWindowsService();
    if (!bins.length && process.platform === "linux") {
        if (tryApt()) {
            startLinuxService();
            await sleep(2000);
            bins = mysqlBins();
        }
    }
    if (bins.length && !stoppedServices.length) {
        startLinuxService();
        for (let i = 0; i < 15; i += 1) {
            if (await portOpen(3306)) break;
            await sleep(1000);
        }
    }

    const env = readEnvFile(ENV_PATH);
    const configured = parseDatabaseUrl(env.DATABASE_URL);
    if (configured && bins.length) {
        if (appUserWorks(bins[0], configured.port)) {
            const probed = await probeServer(bins[0], configured.port);
            if (probed || appUserWorks(bins[0], configured.port)) {
                say("已连上 .env 里的 MySQL（端口 " + configured.port + "）。");
                return configured.port;
            }
        }
    }

    let port = 3306;
    let info = null;
    if (bins.length && await portOpen(3306)) {
        info = await probeServer(bins[0], 3306);
        if (!info) {
            say("3306 端口上有服务，但还不能用 root 登录。");
            if (process.stdin.isTTY) {
                const typed = await ask("请输入本机 MySQL root 密码（安装时设置的；没有密码就直接回车）：");
                if (typed) {
                    rememberRootPassword(typed);
                    info = await probeServer(bins[0], 3306);
                } else {
                    info = await probeServer(bins[0], 3306);
                }
            }
        }
    }

    if (!info) {
        if (await portOpen(3306)) {
            say("3306 端口已被占用，但不是可用的 MySQL 8。改用 3307，避免影响原来的数据库。");
            port = 3307;
        }
        await confirmPortableDownload(stoppedServices);
        await ensurePortable(port);
        bins = mysqlBins();
        if (!bins.length) fail("MySQL 客户端仍未找到。");
        const started = Date.now();
        while (Date.now() - started < 30000) {
            info = await probeServer(bins[0], port);
            if (info) break;
            await sleep(500);
        }
    }
    if (!info) {
        fail("没有找到 MySQL 8。\n请安装 MySQL Community Server 8.0 并启动服务：https://dev.mysql.com/downloads/mysql/\n如果 root 有密码，请先在命令行执行 set MYSQL_ROOT_PASSWORD=你的密码（PowerShell 用 $env:MYSQL_ROOT_PASSWORD=\"你的密码\"），然后重新双击「启动.bat」。");
    }
    say("MySQL 版本 " + info.version + "。正在准备数据库 " + DB_NAME + "……");
    applyGrants(bins[0], info);
    if (!appUserWorks(bins[0], info.port)) {
        fail("数据库用户 suanjing 仍然连不上。请确认 MySQL 允许 127.0.0.1 登录。");
    }
    if (info.rootPassword) rememberRootPassword(info.rootPassword);
    return info.port;
}

async function healthOk(port) {
    try {
        const response = await fetch("http://127.0.0.1:" + port + "/api/health");
        const data = await response.json();
        return !!(data && data.ok === true);
    } catch (error) {
        return false;
    }
}

function openBrowser(url) {
    try {
        if (process.platform === "win32") {
            spawn("cmd", ["/c", "start", "", url], { detached: true, stdio: "ignore" }).unref();
        } else if (process.platform === "darwin") {
            spawn("open", [url], { detached: true, stdio: "ignore" }).unref();
        } else {
            spawn("xdg-open", [url], { detached: true, stdio: "ignore" }).unref();
        }
    } catch (error) {
        say("没能自动打开浏览器，请自己访问 " + url);
    }
}

async function waitHealth(port) {
    const started = Date.now();
    while (Date.now() - started < 30000) {
        if (await healthOk(port)) return true;
        await sleep(400);
    }
    return false;
}

function ensureAdminPassword() {
    let password = "";
    if (exists(ADMIN_PASS_FILE)) {
        password = fs.readFileSync(ADMIN_PASS_FILE, "utf8").trim().split(/\r?\n/)[0];
    }
    const strong = password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
    let created = "";
    if (!strong) {
        password = "Sj" + crypto.randomBytes(6).toString("hex") + "9a";
        fs.writeFileSync(ADMIN_PASS_FILE, password + "\n", { mode: 0o600 });
        created = password;
    }
    writeEnvValue(ENV_PATH, "SEED_ADMIN_PASSWORD", password);
    process.env.SEED_ADMIN_PASSWORD = password;
    return created;
}

async function main() {
    if (nodeMajor() < 18) {
        fail("需要 Node.js 18 或更高版本。当前是 " + process.versions.node + "。\n请到 https://nodejs.org/zh-cn 安装，并勾选 Add to PATH。");
    }
    say("Node.js " + process.versions.node);

    if (!exists(ENV_PATH)) {
        fs.copyFileSync(ENV_EXAMPLE, ENV_PATH);
        say("已根据 server/.env.example 生成 server/.env。");
    }

    const mysqlPort = await ensureMysql();
    const expected = databaseUrl(mysqlPort);
    const current = readEnvFile(ENV_PATH).DATABASE_URL;
    if (current !== expected) {
        writeEnvValue(ENV_PATH, "DATABASE_URL", expected);
        say("已把数据库地址写进 server/.env。");
    }

    const webPort = Number(readEnvFile(ENV_PATH).PORT || 3000);
    if (await healthOk(webPort)) {
        const url = "http://localhost:" + webPort;
        say("网站已经在运行：" + url);
        openBrowser(url);
        return;
    }
    if (await portOpen(webPort)) {
        fail(webPort + " 端口已被别的程序占用。请关掉那个程序，或修改 server/.env 里的 PORT。");
    }

    say("正在安装依赖（第一次会久一些）……");
    const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
    const installed = run(npmCmd, ["install"], { cwd: SERVER, shell: process.platform === "win32" });
    if (installed.status !== 0) {
        fail("npm install 没有成功。请检查网络后重新双击。已经下载过的包会接着用。");
    }

    const freshPassword = ensureAdminPassword();

    say("正在按 schema.prisma 同步数据表（不使用影子库）……");
    const prisma = path.join(SERVER, "node_modules", "prisma", "build", "index.js");
    const pushed = run(process.execPath, [prisma, "db", "push", "--accept-data-loss"], { cwd: SERVER });
    if (pushed.status !== 0) {
        fail("建表失败。请确认 MySQL 已启动，并且 server/.env 里的 DATABASE_URL 可以连上。");
    }

    say("正在写入展项、调查题和管理员……");
    const seeded = run(process.execPath, [path.join(SERVER, "prisma", "seed.js")], { cwd: SERVER });
    if (seeded.status !== 0) {
        fail("初始数据没有写进去。上面的报错是原因。");
    }

    say("正在启动网站……");
    const child = spawn(process.execPath, [path.join(SERVER, "src", "index.js")], {
        cwd: SERVER,
        stdio: "inherit"
    });
    const stop = function () {
        if (portableProcess) portableProcess.kill();
        child.kill();
    };
    process.on("SIGINT", stop);
    process.on("SIGTERM", stop);
    child.on("exit", function (code) {
        if (portableProcess) portableProcess.kill();
        process.exit(code || 0);
    });

    if (!(await waitHealth(webPort))) {
        fail("服务进程已启动，但健康检查没有通过。请看上面的报错。");
    }
    const url = "http://localhost:" + webPort;
    say("已启动： " + url);
    say("管理员用户名是 admin。密码写在 server/.admin-password，不要把这个文件提交到仓库。");
    if (freshPassword) {
        say("这是第一次生成密码，窗口里只显示这一次：");
        console.log(freshPassword);
    }
    say("关闭这个窗口就会停止网站。下次再双击即可，不必重新下载。");
    openBrowser(url);
}

main().catch(function (error) {
    fail(error && error.message ? error.message : String(error));
});
