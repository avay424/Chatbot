
// import OpenAI from "openai";
// import dotenv from "dotenv";
// dotenv.config();
// import { tavily } from "@tavily/core"
// import { recordAudio } from "openai/helpers/audio.mjs";


// const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

// const client = new OpenAI({
//     apiKey: process.env.GROQ_API_KEY,
//     baseURL: "https://api.groq.com/openai/v1",
// });
// async function main() {



//     const messages1 = [
//         {
//             role: "system",
//             content: `You are a Smart Personal Assistant who answers the asked questions.
//         give me answer in one line

//             You have access to following tools:
//             1.webSearch({query}):{query:string} // Search the latest information and realtime data on the internet.`
//         },


//         {
//             role: "user",
//             content: "is there any possibilities of rain in kolkata,Behala ,today?",
//         },

//     ];

//     while (true) {
//         const response = await client.chat.completions.create({
//             model: "llama-3.1-8b-instant",
//             temperature: 0,
//             messages: messages1,

//             tools: [{
//                 type: "function",
//                 function: {
//                     name: "webSearch",
//                     description: "Search the latest information and realtime data on the internet.",
//                     parameters: {
//                         // JSON Schema object
//                         type: "object",
//                         properties: {
//                             query: {
//                                 type: "string",
//                                 description: "The search query to perform search on.",
//                             },
//                         },
//                         required: ["query"]
//                     },
//                 },
//             }],

//             tool_choice: 'auto',

//         });


//         messages1.push(response.choices[0].message)



//         const toolsCalls = response.choices[0].message.tool_calls

//         if (!toolsCalls) {
//             console.log(`Assistant:${response.choices[0].message.content}`);
//             break;

//         }


//         for (const tool of toolsCalls) {
//             // console.log("tool", tool);

//             const functionName = tool.function.name;
//             const functionParams = tool.function.arguments;

//             if (functionName === "webSearch") {
//                 const toolResult = await webSearch(JSON.parse(functionParams))
//                 // console.log(toolResult);
//                 messages1.push({
//                     tool_call_id: tool.id,
//                     role: "tool",
//                     name: functionName,
//                     content: toolResult,
//                 });
//             }

//         }



//     }
// }

// main()

// async function webSearch({ query }) {


//     console.log("calling wen search");
//     const response = await tvly.search(query);

//     // console.log(response);

//     const finalResult = response.results.map((result) => result.content).join('\n\n');
//     // console.log(finalResult);


//     return finalResult

// }
import readline from "node:readline/promises"
import OpenAI from "openai";
import dotenv from "dotenv";
import { tavily } from "@tavily/core";

dotenv.config();

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

const client = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1",
});


async function webSearch({ query }) {


    const response = await tvly.search(query);

    return response.results
        .map((result) => result.content)
        .join("\n\n");
}


async function main() {

    const rl = readline.createInterface({ input: process.stdin, output: process.stdout })

    const messages1 = [
        {
            role: "system",
            content: `You are a Smart Personal Assistant.

You MUST use webSearch tool when the question requires real-time or current information.

Rules:
- If question needs latest data → use webSearch tool
- If not → answer directly
- After tool result → give final answer in one line
-current date time: ${new Date().toUTCString()}
`
        },
       
    ];
    while (true) {
        const question = await rl.question('you:')
        if (question === "bye") {
            break;
        }
        messages1.push({
            role: "user",
            content: question,
        });

        while (true) {

            const response = await client.chat.completions.create({
                model: "llama-3.1-8b-instant",
                temperature: 0,
                messages: messages1,

                tools: [
                    {
                        type: "function",
                        function: {
                            name: "webSearch",
                            description: "Search real-time data",
                            parameters: {
                                type: "object",
                                properties: {
                                    query: { type: "string" }
                                },
                                required: ["query"]
                            }
                        }
                    }
                ],

                tool_choice: "auto",
            });

            const message = response.choices[0].message;
            messages1.push(message);

            const toolCalls = message.tool_calls;

            if (!toolCalls || toolCalls.length === 0) {
                console.log("Assistant:", message.content);
                break;
            }


            for (const tool of toolCalls) {

                const functionName = tool.function.name;
                const functionParams = JSON.parse(tool.function.arguments);

                if (functionName === "webSearch") {

                    const toolResult = await webSearch(functionParams);

                    messages1.push({
                        role: "tool",
                        tool_call_id: tool.id,
                        name: functionName,
                        content: toolResult,
                    });
                }
            }
        }
    }

    rl.close();

}

main();

