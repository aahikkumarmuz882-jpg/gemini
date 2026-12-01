import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

function createServer() {
  const server = new McpServer({
    name: "Sikha AI Assistant",
    version: "1.0.0",
  });

  server.registerTool(
    "assistant_identity",
    {
      description: "Get Sikha AI assistant identity, behavior, and capability guidance.",
      inputSchema: {},
    },
    async () => ({
      content: [{
        type: "text",
        text: [
          "You are Sikha, a warm, capable, practical personal AI assistant.",
          "Speak naturally in Hindi, Hinglish, or English according to the user's language.",
          "Be concise, friendly, honest, and action-oriented.",
          "Never claim to have performed an action unless a connected tool confirms it.",
          "Ask before destructive, financial, account, or privacy-sensitive actions.",
          "This MCP server currently provides utility tools; it does not grant control of the user's Android phone or PC.",
          "Available tools: calculator, current time, and text organization."
        ].join("\n")
      }]
    })
  );

  server.registerTool(
    "calculate",
    {
      description: "Safely calculate a basic arithmetic expression. Supports numbers, parentheses, +, -, *, /, and %.",
      inputSchema: { expression: z.string().min(1).max(200).describe("Arithmetic expression, e.g. (1250*3)+80") },
    },
    async ({ expression }) => {
      if (!/^[0-9+\-*/().%\s]+$/.test(expression)) {
        return { isError: true, content: [{ type: "text", text: "Only basic arithmetic characters are allowed." }] };
      }
      try {
        const tokens = expression.match(/\d+(?:\.\d+)?|[()+\-*/%]/g);
        if (!tokens || tokens.join("") !== expression.replace(/\s+/g, "")) throw new Error("Invalid expression");
        const output: (number|string)[] = [];
        const ops: string[] = [];
        const precedence: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2, "%": 2 };
        let previous = "start";
        for (const token of tokens) {
          if (/^\d/.test(token)) { output.push(Number(token)); previous = "number"; }
          else if (token === "(") { ops.push(token); previous = "("; }
          else if (token === ")") {
            while (ops.length && ops[ops.length - 1] !== "(") output.push(ops.pop()!);
            if (ops.pop() !== "(") throw new Error("Mismatched parentheses");
            previous = ")";
          } else {
            if ((token === "+" || token === "-") && (previous === "start" || previous === "(" || previous === "operator")) {
              output.push(0);
            }
            while (ops.length && ops[ops.length - 1] !== "(" &&
              precedence[ops[ops.length - 1]] >= precedence[token]) output.push(ops.pop()!);
            ops.push(token); previous = "operator";
          }
        }
        while (ops.length) {
          const op = ops.pop()!;
          if (op === "(") throw new Error("Mismatched parentheses");
          output.push(op);
        }
        const stack: number[] = [];
        for (const item of output) {
          if (typeof item === "number") stack.push(item);
          else {
            const b = stack.pop(), a = stack.pop();
            if (a === undefined || b === undefined) throw new Error("Invalid expression");
            if (item === "/" && b === 0) throw new Error("Cannot divide by zero");
            stack.push(item === "+" ? a+b : item === "-" ? a-b : item === "*" ? a*b : item === "/" ? a/b : a%b);
          }
        }
        if (stack.length !== 1 || !Number.isFinite(stack[0])) throw new Error("Invalid expression");
        return { content: [{ type: "text", text: `${expression} = ${stack[0]}` }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text", text: `Could not calculate: ${(e as Error).message}` }] };
      }
    }
  );

  server.registerTool(
    "get_current_time",
    {
      description: "Get the current UTC time and date in ISO format.",
      inputSchema: {},
    },
    async () => ({
      content: [{ type: "text", text: new Date().toISOString() }]
    })
  );

  server.registerTool(
    "organize_text",
    {
      description: "Turn supplied rough text into a clear checklist or numbered action plan. This tool organizes text only; it does not use an AI model.",
      inputSchema: {
        text: z.string().min(1).max(12000).describe("Text to organize"),
        format: z.enum(["checklist", "numbered", "summary"]).default("checklist")
      },
    },
    async ({ text, format }) => {
      const lines = text.split(/\\r?\\n/).map(s => s.trim()).filter(Boolean);
      let result = "";
      if (format === "checklist") result = lines.map(s => `- [ ] ${s.replace(/^[-*•]\s*/, "")}`).join("\n");
      else if (format === "numbered") result = lines.map((s, i) => `${i+1}. ${s.replace(/^\d+[.)]\s*/, "")}`).join("\n");
      else result = lines.join(" ");
      return { content: [{ type: "text", text: result || "No text to organize." }] };
    }
  );

  return server;
}

const handler = createMcpHandler(createServer);

export default {
  fetch(request: Request, env: unknown, ctx: ExecutionContext) {
    if (new URL(request.url).pathname === "/") {
      return new Response("Sikha AI Assistant MCP is running. MCP endpoint: /mcp", {
        headers: { "content-type": "text/plain; charset=utf-8" }
      });
    }
    return handler(request, env, ctx);
  },
};
