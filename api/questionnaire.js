// Serves the setup questionnaire only to visitors who have entered the password.
// The questionnaire HTML lives in /private, so it is never served as a static file.
import { createHmac, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const COOKIE = "q_access";
const safeEq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};
const token = (pw) => createHmac("sha256", pw).update("questionnaire-access-v1").digest("hex");

let cached;
const questionnaire = () => (cached ??= readFileSync(join(process.cwd(), "private", "questionnaire.html"), "utf8"));

const gate = (error) => `<!DOCTYPE html>
<html lang="en-NZ"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Setup questionnaire</title><meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#ffffff,#07130d);--ink:light-dark(#0b0b10,#e9f5ee);--soft:light-dark(#545a63,#a9bdb1);--line:light-dark(#dfe5e2,#1d3328);--green:#00a862;--field:light-dark(#ffffff,#0a1a12);--err:light-dark(#b3261e,#ff8a80)}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif}
.top{background:var(--green);color:#04140c;padding:18px max(5vw,16px)}.top a{color:#04140c;font-weight:600}
main{flex:1;display:grid;place-items:center;padding:32px 16px}
.card{width:100%;max-width:440px}
h1{font:600 clamp(30px,5vw,40px)/1.05 "Space Grotesk",Inter,sans-serif;margin:0 0 10px;text-wrap:balance}
p{margin:0 0 18px;color:var(--soft)}
label{display:block;font-weight:600;margin-bottom:6px}
input{width:100%;font:16px Inter,sans-serif;padding:12px 14px;min-height:48px;border:1.5px solid var(--line);border-radius:12px;background:var(--field);color:var(--ink)}
button{margin-top:14px;width:100%;min-height:48px;border-radius:12px;border:2px solid #04140c;background:#04140c;color:#fff;font:600 16px Inter,sans-serif;cursor:pointer}
input:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid var(--green);outline-offset:3px}
.err{color:var(--err);font-weight:600;margin:12px 0 0}
.note{font-size:14px;margin-top:22px}
</style></head><body>
<div class="top"><a href="/">&larr; Back to the 6-Month AI Agent Programme</a></div>
<main><div class="card">
<h1>Setup questionnaire</h1>
<p>This questionnaire is for businesses on the programme. Enter the password Rustica sent you.</p>
<form method="post" action="/questionnaire/">
<label for="pw">Password</label>
<input type="password" id="pw" name="password" autocomplete="current-password" required autofocus>
<button type="submit">Open the questionnaire</button>
${error ? '<p class="err" role="alert">That password doesn\'t match. Check the message from Rustica and try again.</p>' : ""}
</form>
<p class="note">Don't have it? Call 021 766 372 or email kiaora@rusticalamb.com.</p>
</div></main></body></html>`;

export default function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  const pw = process.env.QUESTIONNAIRE_PASSWORD || "";
  if (!pw) return res.status(503).send(gate(false));

  if (req.method === "POST") {
    const given = String(req.body?.password ?? "").trim();
    if (!safeEq(given, pw)) return res.status(401).send(gate(true));
    res.setHeader("Set-Cookie", `${COOKIE}=${token(pw)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`);
    res.setHeader("Location", "/questionnaire/");
    return res.status(303).end();
  }

  const have = (req.headers.cookie || "").split(/;\s*/).find((c) => c.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1) || "";
  return safeEq(have, token(pw)) ? res.status(200).send(questionnaire()) : res.status(200).send(gate(false));
}
