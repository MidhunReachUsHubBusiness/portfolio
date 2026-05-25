import dns from 'dns'
import express from "express"
import dotenv from 'dotenv/config'
import cookieParser from 'cookie-parser'
import cors from 'cors'

dns.setServers(["1.1.1.1", "8.8.8.8"])

const app = express()

const PORT = process.env.PORT || 3000

//midleware
app.use(express.json())
app.use(cookieParser())
app.use(cors())

app.listen(PORT, () => {
    console.log(`Server is running on: http://localhost:${PORT}`);
})