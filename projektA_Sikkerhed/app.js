import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
app.use(express.json());

// Brug index.html fra public-mappen (index.html er default, så manuel routing er ikke nødvendig)
const fileName = fileURLToPath(import.meta.url);
const dirName = path.dirname(fileName);
app.use(express.static(path.join(dirName, "public")));

// Simuler IP med header i test, ellers brug req.ip
function getClientIp(req) {
  const testIp = req.headers["x-test-ip"];
  // Trim bruges som ekstra sikkerhed, så at IP'er med mellemrum ikke bliver brugt (eksempelvis "1.1.1.1 " og "1.1.1.1")
  if (typeof testIp === "string" && testIp.trim()) {
    return testIp.trim();
  }
  // req.ip er en express funktion som finder IP-adressen fra brugeren
  return req.ip;
}

// Rate limit state pr. IP
const attemptsByIp = new Map();

function getState(ip) {
  if (!attemptsByIp.has(ip)) {
    attemptsByIp.set(ip, {
      fails: 0,
      blockedUntil: 0
    });
  }

  return attemptsByIp.get(ip);
}

const maxFails = 3;
// 5 minutter
const blockMs = 5 * 60 * 1000; 

function loginRateLimit(req, res, next) {
  const ip = getClientIp(req);
  const state = getState(ip);
  const now = Date.now();

  if (state.blockedUntil > now) {
    const retryAfterSec = Math.ceil(
      (state.blockedUntil - now) / 1000
    );

    res.set("Retry-After", String(retryAfterSec));

    return res.status(429).json({
      error: "Du har brugt 3 forsøg på at logge ind.",
      "Prøv igen om": retryAfterSec + " sekunder",
      ip
    });
  }
  next();
}

const user = {
  email: "test@test.dk",
  password: "1234"
};

app.post("/login", loginRateLimit, (req, res) => {
  const { email, password } = req.body ?? {};
  const ip = getClientIp(req);
  const state = getState(ip);

  const isValid =
    email === user.email &&
    password === user.password;

  if (!isValid) {
    state.fails += 1;

    if (state.fails >= maxFails) {
      state.blockedUntil = Date.now() + blockMs;

      return res.status(429).json({
        error: "Du har brugt 3 forsøg på at logge ind.",
        blokeretISekunder:
          Math.ceil(blockMs / 1000),
        ip
      });
    }

    return res.status(401).json({
      error: "Password eller email er forkert",
      "Forsøg tilbage": maxFails - state.fails,
      ip
    });
  }

  // Success => reset
  state.fails = 0;
  state.blockedUntil = 0;

  res.json({
    success: true,
    ip
  });
});

app.listen(3000, () =>
  console.log(
    "Server kører på http://localhost:3000"
  )
);