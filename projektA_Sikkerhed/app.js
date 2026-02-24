import express from "express";
import session from "express-session";

const app = express();
app.use(express.json());

app.use(
  session({
    secret: "dev-secret",
    resave: false,
    saveUninitialized: false,
  })
);

// Lavet så jeg kan simulere forskellige IP-adresser i test -> "x-test-i: x.x.x.x"
function getClientIp(req) {
  const testIp = req.headers["x-test-ip"];
  if (typeof testIp === "string" && testIp.trim()) return testIp.trim();
  return req.ip;
}

const USER = { id: "u1", email: "test@test.dk", password: "1234" };

app.post("/login", (req, res) => {
  const { email, password } = req.body ?? {};
  const ip = getClientIp(req);

  const ok = email === USER.email && password === USER.password;
  if (!ok) {
    return res.status(401).json({ error: "Invalid credentials", ip });
  }

  req.session.userId = USER.id;
  res.json({ success: true, userId: USER.id, ip });
});

app.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ success: true }));
});

app.get("/protected", (req, res) => {
  if (!req.session.userId) return res.status(401).send("Not logged in");
  res.send("Protected content ✅");
});

app.get("/", (req, res) => {
  res.send(`
    <h1>Server kører</h1>
    <p>Prøv:</p>
    <ul>
      <li>POST /login</li>
      <li>GET /protected</li>
      <li>POST /logout</li>
    </ul>
  `);
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));