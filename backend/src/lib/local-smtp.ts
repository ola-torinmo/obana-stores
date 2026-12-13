// A tiny SMTP sender for trying emails on a laptop with MailHog (no login, no TLS).
// Only used when LOCAL_SMTP is set, e.g. LOCAL_SMTP=localhost:1025. Never used on the live shop.
import net from "net"

import { LOCAL_SMTP } from "./constants"
export { LOCAL_SMTP }

export function sendLocalMail(opts: { from: string; to: string; subject: string; html: string }) {
  const [host, port] = LOCAL_SMTP.split(":")
  const subject = `=?UTF-8?B?${Buffer.from(opts.subject).toString("base64")}?=`
  const body = Buffer.from(opts.html).toString("base64").replace(/.{76}/g, "$&\r\n")
  const message = [
    `From: ${opts.from}`, `To: ${opts.to}`, `Subject: ${subject}`, "MIME-Version: 1.0",
    "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "", body, ".",
  ].join("\r\n")
  const steps = ["HELO obana.local", `MAIL FROM:<${opts.from.replace(/.*</, "").replace(/>.*/, "")}>`, `RCPT TO:<${opts.to}>`, "DATA", message, "QUIT"]
  return new Promise<void>((resolve, reject) => {
    const sock = net.createConnection(Number(port) || 1025, host || "localhost")
    let i = 0
    sock.setTimeout(8000, () => { sock.destroy(); reject(new Error("The local mail server didn't answer.")) })
    sock.on("data", (d) => {
      const code = Number(d.toString().slice(0, 3))
      if (code >= 400) { sock.destroy(); return reject(new Error(`Local mail server said: ${d.toString().trim()}`)) }
      if (i < steps.length) sock.write(steps[i++] + "\r\n")
      else { sock.end(); resolve() }
    })
    sock.on("error", (e) => reject(new Error(`Couldn't reach the local mail server at ${LOCAL_SMTP}: ${e.message}`)))
    sock.on("end", () => resolve())
  })
}
