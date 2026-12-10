// import { Router } from "express";
// import { GoogleGenAI } from "@google/genai";
// import Task from "../models/Task.js";

// const router = Router();

// const getGeminiClient = () => {
//   if (!process.env.GEMINI_API_KEY) {
//     const error = new Error("Gemini AI is not configured.");
//     error.code = "GEMINI_NOT_CONFIGURED";
//     throw error;
//   }

//   return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
// };

// const createAnalysis = async (tasks) => {
//   const ai = getGeminiClient();
//   const prompt = `Analyze the following tasks and return only valid JSON.

// Tasks:
// ${JSON.stringify(tasks.map((task) => ({
//   id: task.id,
//   title: task.title,
//   description: task.description,
//   owner: task.owner,
//   status: task.status,
//   attachmentCount: task.attachments?.length ?? 0,
// })), null, 2)}

// Return this JSON shape:
// {
//   "summary": "Short overall summary",
//   "priorities": ["Priority 1", "Priority 2"],
//   "recommendations": ["Recommendation 1", "Recommendation 2"],
//   "risks": ["Risk 1", "Risk 2"]
// }`;

//   const response = await ai.models.generateContent({
//     model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
//     contents: prompt,
//   });

//   const text = typeof response.text === "string"
//     ? response.text
//     : response.text?.();

//   if (!text) {
//     throw new Error("Gemini returned an empty analysis.");
//   }

//   try {
//     return JSON.parse(text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
//   } catch {
//     return { summary: text, priorities: [], recommendations: [], risks: [] };
//   }
// };

// const handleAiError = (res, error) => {
//   console.error("AI request failed:", error);

//   if (error.code === "GEMINI_NOT_CONFIGURED") {
//     return res.status(503).json({ message: error.message });
//   }

//   return res.status(502).json({
//     message: error.message || "Unable to generate task analysis.",
//   });
// };

// router.get("/analysis", async (req, res) => {
//   try {
//     const tasks = await Task.find({ userId: req.user.userId });
//     const counts = tasks.reduce((result, task) => {
//       result[task.status] = (result[task.status] ?? 0) + 1;
//       return result;
//     }, {});

//     const analysis = await createAnalysis(tasks);
//     return res.json({
//       generatedAt: new Date().toISOString(),
//       totals: {
//         all: tasks.length,
//         todo: counts.todo ?? 0,
//         inProgress: counts["in-progress"] ?? 0,
//         done: counts.done ?? 0,
//       },
//       analysis,
//     });
//   } catch (error) {
//     return handleAiError(res, error);
//   }
// });

// router.get("/analysis/task/:taskId", async (req, res) => {
//   try {
//     const task = await Task.findOne({
//       _id: req.params.taskId,
//       userId: req.user.userId,
//     });

//     if (!task) {
//       return res.status(404).json({ message: "Task not found." });
//     }

//     const analysis = await createAnalysis([task]);
//     return res.json({
//       taskId: task.id,
//       generatedAt: new Date().toISOString(),
//       analysis,
//     });
//   } catch (error) {
//     if (error.name === "CastError") {
//       return res.status(400).json({ message: "Invalid task ID." });
//     }
//     return handleAiError(res, error);
//   }
// });

// export default router;
import { Router } from "express"
import { analyzeContent } from "../ai/gemini-test.js";
import Task from "../models/Task.js";


const router= Router()

router.post("/analyse",async(req,res)=>{
    const content=req.body.content;
    console.log("The message body is :",req.body)
    if(!content ||content.trim()===""){
        return res.status(400).json({message:"Content is required"})
    }
    const result=await analyzeContent(content);
    res.json({message: "Analyze content", result});

})

router.post("/analyse/:taskId", async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.taskId,
      userId: req.user.userId,
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    const userPrompt =
      typeof req.body.prompt === "string" ? req.body.prompt.trim() : "";
    const taskDetails = `Title: ${task.title}\nDescription: ${
      task.description || "No description provided."
    }\nStatus: ${task.status}\nOwner: ${task.owner}`;
    const analysisPrompt = userPrompt
      ? `Analyze this task according to the user's request. Use the task details as context.\n\nTask details:\n${taskDetails}\n\nUser's request:\n${userPrompt}`
      : `Analyze this task based on its description and provide a useful summary and insights.\n\nTask details:\n${taskDetails}`;

    const result = await analyzeContent(analysisPrompt);
    return res.json({
      message: "Task analyzed.",
      description: task.description,
      result,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid task ID." });
    }

    console.error("Task AI analysis failed:", error);
    return res.status(502).json({
      message: "Unable to generate an AI report. Please try again.",
    });
  }
});

export default router;