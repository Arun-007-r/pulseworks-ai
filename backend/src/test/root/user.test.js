import express from "express";
import request from "supertest";
import { describe, expect, test } from "@jest/globals";
import userRouter from "../../routes/user.js";

const app = express();
app.use(express.json());
app.use("/api/user", userRouter);

describe("User routes", () => {
  test("GET /api/user returns all users", async () => {
    const response = await request(app).get("/api/user");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 1, username: "Arun" }),
        expect.objectContaining({ id: 2, username: "Bharat" }),
      ])
    );
  });

  test("GET /api/user/:id returns an existing user", async () => {
    const response = await request(app).get("/api/user/1");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: 1,
      username: "Arun",
      email: "arun@gmail.com",
      phonenumber: "9566593774",
    });
  });

  test("GET /api/user/:id returns 404 for a missing user", async () => {
    const response = await request(app).get("/api/user/999");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: "User not found" });
  });

  test("POST /api/user creates a new user", async () => {
    const response = await request(app).post("/api/user").send({
      username: "Chitra",
      email: "chitra@gmail.com",
      phonenumber: "9876543210",
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 3,
          username: "Chitra",
          email: "chitra@gmail.com",
          phonenumber: "9876543210",
        }),
      ])
    );
  });

  test("PUT /api/user/:id updates an existing user", async () => {
    const response = await request(app).put("/api/user/3").send({
      username: "Chitra Kumar",
    });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User updated successfully");
    expect(response.body.Updateduser).toEqual({
      id: 3,
      username: "Chitra Kumar",
      email: "chitra@gmail.com",
      phonenumber: "9876543210",
    });
  });

  test("DELETE /api/user/:id deletes an existing user", async () => {
    const response = await request(app).delete("/api/user/3");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("User deleted successfully");
    expect(response.body.users).not.toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 3 })])
    );
  });
})