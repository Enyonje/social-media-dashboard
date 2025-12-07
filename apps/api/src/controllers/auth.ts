import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma";
import { registerSchema, loginSchema } from "../schemas/auth";
import { signAccess, signRefresh } from "../lib/jwt";

export async function register(req: any, res: any) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email, password, name, organizationName } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: "Email already in use" });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, passwordHash, name }
  });

  const org = await prisma.organization.create({ data: { name: organizationName } });
  await prisma.membership.create({
    data: { userId: user.id, organizationId: org.id, role: "OWNER" }
  });

  const access = signAccess({ sub: user.id });
  const refresh = signRefresh({ sub: user.id });

  return res.status(201).json({ user: { id: user.id, email, name }, org: { id: org.id, name: org.name }, tokens: { access, refresh } });
}

export async function login(req: any, res: any) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const access = signAccess({ sub: user.id });
  const refresh = signRefresh({ sub: user.id });

  return res.json({ user: { id: user.id, email, name: user.name }, tokens: { access, refresh } });
}

export async function me(req: any, res: any) {
  const userId = req.userId as string;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return res.status(404).json({ error: "Not found" });
  return res.json({ id: user.id, email: user.email, name: user.name });
}