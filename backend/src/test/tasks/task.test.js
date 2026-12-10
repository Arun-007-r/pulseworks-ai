import "dotenv/config"; // 1. Load .env variables
import express from "express";
import mongoose from "mongoose";
import taskRouter from "../../routes/tasks.js";
import requireAuth from "../../middleware/auth.js";
import { describe, test, expect, beforeAll, afterAll } from "@jest/globals";
import jwt from "jsonwebtoken";
import request from "supertest";

const app = express();
app.use(express.json());
app.use("/api/tasks", requireAuth, taskRouter);

const owner = "6b113b279ad928b783003ac4";

// 2. Use the same JWT_SECRET that middleware/auth.js uses
const token = jwt.sign(
  { userId: owner, role: "Member" },
  process.env.JWT_SECRET,
  { expiresIn: "1d" }
);

beforeAll(async () => {
  await mongoose.connect("mongodb://localhost:27017/pulseworks");
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe("Test task based API calls/paths", () => {
  test("Need to create a new task without error", async () => {
    const response = await request(app)
      .post("/api/tasks/")
      .set({
        Authorization: `Bearer ${token}`,
      })
      .send({
        title: "Task 1 from the test API",
        owner: owner,
      });

    expect(response.body.title).toBe("Task 1 from the test API");
    expect(response.body.userId).toBe(owner);
  });
});
