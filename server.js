const express = require("express");
require("dotenv").config();
const twilio = require("twilio");

const app = express();

app.options("*", (req, res) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  res.status(204).send("");
});

app.use((req, res, next) => {
  res.set("Access-Control-Allow-Origin", "*");
  next();
});

app.use(express.json());

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

app.get("/", (req, res) => {
  res.json({ status: "running" });
});

app.post("/send-sos", async (req, res) => {
  const { contacts, userName, location, mapsLink } = req.body;
  console.log("SOS from:", userName, "Contacts:", contacts);

  const message = `SOS! ${userName} needs help! Map: ${mapsLink} Call now!`;
  try {
    for (const c of contacts) {
      const number = c.phone.replace(/\D/g, "");
      const to = `+91${number.slice(-10)}`;
      console.log("Sending to:", to);
      await client.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: to,
      });
    }
    console.log("All SMS sent!");
    res.json({ success: true });
  } catch (error) {
    console.log("Error:", error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

setInterval(() => {}, 1000);
app.listen(3001, () => console.log("✅ Server running on port 3001"));