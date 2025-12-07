"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.me = me;
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../schemas/auth");
const jwt_1 = require("../lib/jwt");
async function register(req, res) {
    const parsed = auth_1.registerSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
    const { email, password, name, organizationName } = parsed.data;
    const existing = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (existing)
        return res.status(409).json({ error: "Email already in use" });
    const passwordHash = await bcrypt_1.default.hash(password, 12);
    const user = await prisma_1.prisma.user.create({
        data: { email, passwordHash, name }
    });
    const org = await prisma_1.prisma.organization.create({ data: { name: organizationName } });
    await prisma_1.prisma.membership.create({
        data: { userId: user.id, organizationId: org.id, role: "OWNER" }
    });
    const access = (0, jwt_1.signAccess)({ sub: user.id });
    const refresh = (0, jwt_1.signRefresh)({ sub: user.id });
    return res.status(201).json({ user: { id: user.id, email, name }, org: { id: org.id, name: org.name }, tokens: { access, refresh } });
}
async function login(req, res) {
    const parsed = auth_1.loginSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
    const { email, password } = parsed.data;
    const user = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (!user)
        return res.status(401).json({ error: "Invalid credentials" });
    const ok = await bcrypt_1.default.compare(password, user.passwordHash);
    if (!ok)
        return res.status(401).json({ error: "Invalid credentials" });
    const access = (0, jwt_1.signAccess)({ sub: user.id });
    const refresh = (0, jwt_1.signRefresh)({ sub: user.id });
    return res.json({ user: { id: user.id, email, name: user.name }, tokens: { access, refresh } });
}
async function me(req, res) {
    const userId = req.userId;
    const user = await prisma_1.prisma.user.findUnique({ where: { id: userId } });
    if (!user)
        return res.status(404).json({ error: "Not found" });
    return res.json({ id: user.id, email: user.email, name: user.name });
}
//# sourceMappingURL=auth.js.map