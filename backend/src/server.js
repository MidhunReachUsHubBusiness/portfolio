import dns from 'dns'
import express from "express"
import dotenv from 'dotenv/config'
import cors from 'cors'
import nodeMailer from 'nodemailer'
import validator from 'validator'
import path from 'path'

dns.setServers(["1.1.1.1", "8.8.8.8"])

const app = express()

const PORT = process.env.PORT || 3000

const __dirname = path.resolve()

//midleware
app.use(express.json())
app.use(cors({ origin: process.env.FRONTEND_URL }))

//......................................

//nodemailer setup
const sendMail = nodeMailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.NO_REPLAY_EMAIL,
        pass: process.env.NO_REPLAY_PASS
    }
})

//.........................................

//api

app.post("/api/sendMail", async (req, res) => {

    const { name, email, message } = req.body

    try {
        const trimName = name.trim()
        if (!trimName) {
            return res.status(400).json({ success: false, message: "You must enter your name" })
        }

        //email validation
        if (!email) {
            return res.status(400).json({ success: false, message: "You must enter your Email" })
        }
        if (!validator.isEmail(email, {
            allow_underscores: false,
            allow_utf8_local_part: false,
            host_whitelist: ["gmail.com", "outlook.com"]
        })) {
            return res.status(400).json({ success: false, message: "Invalid Email syntax" })
        }

        const trimMessage = message.trim()
        if (!trimMessage) {
            return res.status(400).json({ success: false, message: "You have to enter your message" })
        }

        await sendMail.sendMail({
            from: `"Porfolio" <${process.env.NO_REPLAY_EMAIL}>`,
            to: "midhunsreekkuttan987@gmail.com",
            replyTo: email,
            subject: `Portfolio Contact: Message from ${name}`,
            html: `
                <div style="font-family: sans-serif; padding: 20px; border-radius: 10px; background-color: #f9f9f9;">
                    <h2>New Message from your Portfolio!</h2>
                    <p><strong>Name:</strong> ${trimName}</p>
                    <p><strong>Email:</strong> ${email}</p>
                    <hr />
                    <p><strong>Message:</strong></p>
                    <p style="white-space: pre-wrap;">${trimMessage}</p>
                </div>
            `
        })

        res.status(200).json({ success: true, message: "Email sent successfully!" })

    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error.message })
    }

})

if (process.env.NODE_ENV === "production") {

    app.use(express.static(path.join(__dirname, "../frontend/dist")))

    app.get(/.*/, (_, res) => {
        res.sendFile(path.join(__dirname, '../frontend/dist/index.html'))
    })

}

if (process.env.NODE_ENV === "development") {
    app.listen(PORT, () => {
        console.log(`Server is running on: http://localhost:${PORT}`);
    })
}

export default app