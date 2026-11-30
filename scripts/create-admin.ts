// Create (or reset the password of) an admin from the terminal.
//   npm run admin:create -- you@example.com "Your Name"            → ADMIN
//   npm run admin:create -- helper@example.com "Helper" ASSISTANT  → portfolio only
// The password is asked interactively (not echoed) and never stored in shell history.
// Targets whatever DATABASE_URL is set (local .env, or `vercel env pull` for production).
import 'dotenv/config'
import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'
import { prisma } from '../lib/db'
import { hashPassword } from '../lib/password'

function askHidden(q: string): Promise<string> {
  let muted = false
  const out = new Writable({ write(chunk, _e, cb) { if (!muted) process.stdout.write(chunk); cb() } })
  const rl = createInterface({ input: process.stdin, output: out, terminal: true })
  return new Promise((res) => { rl.question(q, (a) => { rl.close(); process.stdout.write('\n'); res(a) }); muted = true })
}

async function main() {
  const [emailArg, name = 'Admin', roleArg = 'ADMIN'] = process.argv.slice(2)
  const email = emailArg?.trim().toLowerCase()
  const role = roleArg.toUpperCase() as 'ADMIN' | 'ASSISTANT'
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !['ADMIN', 'ASSISTANT'].includes(role)) {
    console.error('usage: npm run admin:create -- <email> "<name>" [ADMIN|ASSISTANT]'); process.exit(1)
  }
  const pw = await askHidden('รหัสผ่าน (10 ตัวขึ้นไป): ')
  if (pw.length < 10) { console.error('รหัสผ่านสั้นเกินไป'); process.exit(1) }
  if (pw !== (await askHidden('ยืนยันรหัสผ่าน: '))) { console.error('รหัสผ่านไม่ตรงกัน'); process.exit(1) }
  const passwordHash = await hashPassword(pw)
  const user = await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash, role, name, active: true },
    create: { email, name, role, passwordHash },
  })
  await prisma.adminSession.deleteMany({ where: { userId: user.id } })
  console.log(`✓ ${user.email} (${user.role}) พร้อมใช้งาน — เข้าสู่ระบบที่ /admin/login`)
}
main().catch((e) => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
