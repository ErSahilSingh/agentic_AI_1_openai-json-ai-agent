import OpenAI from "openai";
import fs from "fs";
import readline from "readline";
import "dotenv/config";   

const data = JSON.parse(fs.readFileSync("./data.json", "utf-8"));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});


const SYSTEM_PROMPT = `
You are a helpful AI assistant for a company.
You ONLY answer questions based on the data provided below.
If the answer is not in the data, say "I don't have that information."

Here is the company data (JSON):
${JSON.stringify(data, null, 2)}
`;


const conversationHistory = [];

async function chat(userMessage) {
  // Add user message to history
  conversationHistory.push({
    role: "user",
    content: userMessage,
  });

  // Call OpenAI
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",          // cheap & fast for learning
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      ...conversationHistory,       // full conversation history
    ],
    temperature: 0.3,               // low = more factual answers
  });

  console.log("----AI Work Check ----", response)


  const assistantReply = response.choices[0].message.content;

  // Save assistant reply to history
  conversationHistory.push({
    role: "assistant",
    content: assistantReply,
  });

  return assistantReply;
}


async function main() {
  console.log("\n🤖  AI Agent is ready! (Ctrl+C to exit)\n");
  console.log("📄  Loaded data from: data.json");
  console.log("─".repeat(45));

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const askQuestion = () => {
    rl.question("\nYou: ", async (input) => {
      const userInput = input.trim();

      if (!userInput) {
        askQuestion();
        return;
      }

      try {
        const reply = await chat(userInput);
        console.log(`\n🤖 Agent: ${reply}\n`);
      } catch (err) {
        console.error("❌ Error:", err.message);
      }

      askQuestion(); // next turn
    });
  };

  askQuestion();
}

main();