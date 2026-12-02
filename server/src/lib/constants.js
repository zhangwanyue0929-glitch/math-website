// 登录状态保留 7 天。Cookie 的 maxAge 和 sessions 表的过期时间用同一个数。
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

module.exports = { SESSION_MS: SESSION_MS };
