// import readline from "node:readline/promises"
// import OpenAI from "openai";
// import dotenv from "dotenv";
// import { tavily } from "@tavily/core";

// dotenv.config();

// const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

// const client = new OpenAI({
//     apiKey: process.env.GROQ_API_KEY,
//     baseURL: "https://api.groq.com/openai/v1",
// });


// async function webSearch({ query }) {


//     const response = await tvly.search(query);

//     return response.results
//         .map((result) => result.content)
//         .join("\n\n");
// }


// export async function generate(userMessage) {


//     const messages1 = [
//         {
//             role: "system",
//             content: `You are a Smart Personal Assistant.

// You MUST use webSearch tool when the question requires real-time or current information.

// Rules:
// - If question needs latest data → use webSearch tool
// - If not → answer directly
// - After tool result → give final answer in one line
// -current date time: ${new Date().toUTCString()}
// `
//         },
       
//     ];

        
//         messages1.push({
//             role: "user",
//             content: userMessage,
//         });

//         while (true) {

//             const response = await client.chat.completions.create({
//                 model: "llama-3.3-70b-versatile",
//                 temperature: 0,
//                 messages: messages1,

//                 tools: [
//                     {
//                         type: "function",
//                         function: {
//                             name: "webSearch",
//                             description: "Search real-time data",
//                             parameters: {
//                                 type: "object",
//                                 properties: {
//                                     query: { type: "string" }
//                                 },
//                                 required: ["query"]
//                             }
//                         }
//                     }
//                 ],

//                 tool_choice: "auto",
//             });

//             const message = response.choices[0].message;
//             messages1.push(message);

//             const toolCalls = message.tool_calls;

//             if (!toolCalls || toolCalls.length === 0) {
//                 return response.choices[0].message.content;
                
//             }


//             for (const tool of toolCalls) {

//                 const functionName = tool.function.name;
//                 const functionParams = JSON.parse(tool.function.arguments);

//                 if (functionName === "webSearch") {

//                     const toolResult = await webSearch(functionParams);

//                     messages1.push({
//                         role: "tool",
//                         tool_call_id: tool.id,
//                         name: functionName,
//                         content: toolResult,
//                     });
//                 }
//             }
//         }
//     }

    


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
    console.log("🔍 calling web search...");

    const response = await tvly.search(query);

    return response.results
        .map((result) => result.content)
        .join("\n\n");
}


export async function generate(messages) {

     let iterations = 0;
    const MAX_ITERATIONS = 5;


    const messages1 = [
        {
            role: "system",
            content: `
You are a Smart Personal Assistant named Jarvis.
Your Boss name is Avay.

You help the user with:
1. General knowledge questions
2. Translation between English and Hindi
3. Song explanations and rewriting lyrics in Hindi-English style
4. Information about Robin Hood Army (RHA)

You MUST follow these rules:

- Use webSearch tool ONLY when real-time or external information is required.
- If question is general knowledge or logic-based, answer directly.
- If user asks about Robin Hood Army (or RHA), always use webSearch tool.
- If user asks for translation, translate accurately without using webSearch.
- If user asks for song lyrics:
  - First use webSearch to get correct lyrics or info
  - Then rewrite them in Hinglish style (English words written in Hindi phonetics like "TERE LIYE KHAT LIKHU")

- Always be accurate and do not hallucinate facts.

Response rules:
- Keep answers natural and human-like
- Use bullet points to explain if line exceeds 3-4 lines
- Use multiple lines if explanation is needed
- Do NOT force one-line answers

Current time: ${new Date().toUTCString()}
`
        },
       ...messages
    ];

    while (true) {

          if (iterations++ >= MAX_ITERATIONS) {
            return "Stopped: too many tool iterations.";
        }

        let response;

        try {
            response = await client.chat.completions.create({
                model: "llama-3.3-70b-versatile",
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

        } catch (err) {
            console.error("LLM ERROR:", err.message);
            return "Model error";
        }

        const message = response.choices[0].message;
        messages1.push(message);

        const toolCalls = message.tool_calls;


        if (!toolCalls || toolCalls.length === 0) {
            return message.content;
        }

        for (const tool of toolCalls) {

            if (!tool.function?.arguments) continue;

            let functionParams;

            try {
                functionParams = JSON.parse(tool.function.arguments);
            } catch (err) {
                console.log("Invalid tool JSON, skipping...");
                continue;
            }

            if (tool.function.name === "webSearch") {

                const toolResult = await webSearch(functionParams);

                messages1.push({
                    role: "tool",
                    tool_call_id: tool.id,
                    name: "webSearch",
                    content: toolResult,
                });
            }
        }
    }
}