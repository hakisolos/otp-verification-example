import e from "express";
import conndb from "./src/db";
import { generateOTP } from "./src/utils";
const app = e();

app.use(e.json());
const PORT = process.env.PORT || 3000;

app.get("/", async (req, res) =>    {
    return res.json({ message: "api running" });
});

app.post("/otp/generate", async (req, res) => {
    const { email } = req.body;
    if (!email) return res.json({ error: "bad request, 'email' required" });
    try {
        const client = conndb();
        const code = generateOTP();
        await client?.query("DELETE FROM otp WHERE email = $1", [email]);
        await client?.query(
            "INSERT INTO otp (email, code) VALUES ($1,$2);",
            [email, code]
        );

        return res.json({ message: "otp generated", data: code });
    } catch (err) {
        console.log(err);
        return res.json({ error: err });
    }
});

app.post("/otp/verify", async (req, res) => {
    const { code, email } = req.body;
    if (!code) return res.json({ error: "otp code missing" });
    if (!email) return res.json({ error: "email missing" });

    const client = conndb();
    const result = await client?.query(
        `SELECT code, created_at 
         FROM otp 
         WHERE email = $1
         ORDER BY created_at DESC
         LIMIT 1;`,
        [email]
    );

    if (!result?.rows || result.rows.length === 0)
        return res.json({ message: "Invalid OTP" });

    const dbCode = result.rows[0].code;
    const createdAt = new Date(result.rows[0].created_at).getTime();

    if (Date.now() - createdAt > 5 * 60 * 1000)
        return res.json({ message: "otp expired" });

    if (dbCode != code) return res.json({ message: "invalid code" });

    await client?.query("DELETE FROM otp WHERE email = $1", [email]);
    return res.json({ message: "otp verified" });
});

app.listen(PORT, () => {
    console.log("api running");
});
