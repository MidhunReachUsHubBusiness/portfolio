import dns from "dns"
import express from "express"
import "dotenv/config"
import cors from "cors"
import nodeMailer from "nodemailer"
import validator from "validator"
import path from "path"
import fs from "fs"
import { pathToFileURL, fileURLToPath } from "url"

dns.setServers(["1.1.1.1", "8.8.8.8"])

const app = express()

const PORT = process.env.PORT || 3000

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const projectRoot = path.resolve(__dirname, "../..")

const frontendDist = path.join(projectRoot, "frontend/dist/client")
const ssrDist = path.join(projectRoot, "frontend/dist/server")

// Middleware
app.use(express.json())

app.use(
    cors({
        origin: process.env.FRONTEND_URL
    })
)

// Serve static assets only.
app.use(
    express.static(frontendDist, {
        index: false
    })
)

// --------------------------------------------------
// Nodemailer
const sendMail = nodeMailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.NO_REPLAY_EMAIL,
        pass: process.env.NO_REPLAY_PASS
    }
})

// --------------------------------------------------
// API
app.post("/api/sendMail", async (req, res) => {

    const { name, email, message } = req.body

    try {

        const trimName = name?.trim()

        if (!trimName) {
            return res.status(400).json({
                success: false,
                message: "You must enter your name"
            })
        }

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "You must enter your Email"
            })
        }

        if (!validator.isEmail(email, {
            allow_underscores: false,
            allow_utf8_local_part: false,
            host_whitelist: ["gmail.com", "outlook.com"]
        })) {
            return res.status(400).json({
                success: false,
                message: "Invalid Email syntax"
            })
        }

        const trimMessage = message?.trim()

        if (!trimMessage) {
            return res.status(400).json({
                success: false,
                message: "You have to enter your message"
            })
        }

        await sendMail.sendMail({

            from: `"Portfolio" <${process.env.NO_REPLAY_EMAIL}>`,

            to: "midhunsreekkuttan987@gmail.com",

            replyTo: email,

            subject: `Portfolio Contact: Message from ${trimName}`,

            html: `
                <div
                    style="
                        font-family: sans-serif;
                        padding: 20px;
                        border-radius: 10px;
                        background-color: #f9f9f9;
                    "
                >

                    <h2>New Message from your Portfolio!</h2>

                    <p>
                        <strong>Name:</strong>
                        ${trimName}
                    </p>

                    <p>
                        <strong>Email:</strong>
                        ${email}
                    </p>

                    <hr />

                    <p>
                        <strong>Message:</strong>
                    </p>

                    <p style="white-space: pre-wrap;">
                        ${trimMessage}
                    </p>

                </div>
            `
        })

        return res.status(200).json({
            success: true,
            message: "Email sent successfully!"
        })

    } catch (error) {

        console.error(error)

        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
})

// --------------------------------------------------
// React SSR
app.get(
    /^(?!\/api(?:\/|$)).*/,
    async (req, res) => {

        try {

            const templatePath = path.join(
                frontendDist,
                "index.html"
            )

            console.log("SSR DEBUG:", {
                cwd: process.cwd(),
                __dirname,
                projectRoot,
                frontendDist,
                ssrDist,

                indexExists: fs.existsSync(
                    path.join(frontendDist, "index.html")
                ),

                ssrExists: fs.existsSync(
                    path.join(ssrDist, "entry-server.js")
                )
            })

            const template = fs.readFileSync(
                templatePath,
                "utf-8"
            )

            // Convert Windows filesystem path
            // to a file:// URL for ESM import
            const ssrEntry = pathToFileURL(
                path.join(ssrDist, "entry-server.js")
            ).href

            // Load SSR bundle
            const { render } = await import(ssrEntry)

            // Render React on the server
            const appHtml = render(req.originalUrl)

            // Inject React HTML into #root
            const html = template.replace(
                '<div id="root"></div>',
                `<div id="root">${appHtml}</div>`
            )

            return res
                .status(200)
                .set("Content-Type", "text/html")
                .send(html)

        } catch (error) {

            console.error("SSR Error:", error)

            return res.status(500).status(500)
                .type("text")
                .send(error.stack)
        }
    }
)

// --------------------------------------------------
app.listen(PORT, () => {
    console.log(`Server is running on: http://localhost:${PORT}`)

})

export default app