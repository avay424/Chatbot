// import express from "express";
// import { generate } from "./chatbot.js";
// const app = express();
// const port = 3000;

// app.use(express.json());

// app.get("/", (req, res) => {
//     res.send("Hello World!");
// });

// app.post("/chat",async (req, res) => {

//     const { message } = req.body;

//    const result= await generate(message)

//     console.log(message);

//     res.json({
//         message: result
//     });
// });

// app.listen(port, () => {
//     console.log(`Example app listening on port ${port}`);
// });

import express from "express";
import cors from "cors";
import { generate } from "./chatbot.js";
import dotenv from "dotenv";
dotenv.config();

const app = express();
const PORT=process.env.PORT

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Server Running");
});

app.post("/chat", async (req, res) => {

    try {

        const { messages } = req.body;

        const result = await generate(messages);

        res.json({
            message: result
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});