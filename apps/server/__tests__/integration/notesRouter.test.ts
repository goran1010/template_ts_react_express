import request from "supertest";
import { describe, test, expect, afterEach } from "vitest";
import { app } from "../../src/app.js";
import { prisma } from "../../src/db/prisma.js";

afterEach(async () => {
  await prisma.note.deleteMany();
});

describe("GET /api/notes", () => {
  test("responds with an empty list when there are no notes", async () => {
    const response = await request(app).get("/api/notes");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: "Notes retrieved successfully.",
      data: [],
    });
  });

  test("responds with notes, newest first", async () => {
    await prisma.note.create({
      data: { title: "Older", createdAt: new Date("2026-01-01") },
    });
    await prisma.note.create({
      data: { title: "Newer", createdAt: new Date("2026-02-01") },
    });

    const response = await request(app).get("/api/notes");

    expect(response.status).toBe(200);
    const titles = (response.body as { data: { title: string }[] }).data.map(
      (note) => note.title,
    );
    expect(titles).toEqual(["Newer", "Older"]);
  });
});

describe("GET /api/notes/:id", () => {
  test("responds with the note", async () => {
    const note = await prisma.note.create({
      data: { title: "Find me", content: "Here I am" },
    });

    const response = await request(app).get(`/api/notes/${note.id.toString()}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: "Note retrieved successfully.",
      data: expect.objectContaining({
        id: note.id,
        title: "Find me",
        content: "Here I am",
      }) as unknown,
    });
  });

  test("responds with 404 when the note does not exist", async () => {
    const response = await request(app).get("/api/notes/999999");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: { code: "NOT_FOUND", message: "Note not found." },
    });
  });

  test("responds with 400 when the id is not a positive integer", async () => {
    const response = await request(app).get("/api/notes/abc");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed.",
        issues: [expect.objectContaining({ path: "id" })],
      },
    });
  });
});

describe("POST /api/notes", () => {
  test("creates a note with trimmed values and responds with 201", async () => {
    const response = await request(app)
      .post("/api/notes")
      .send({ title: "  New note  ", content: " Some content " });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      message: "Note created.",
      data: expect.objectContaining({
        title: "New note",
        content: "Some content",
      }) as unknown,
    });

    const notesInDb = await prisma.note.findMany();
    expect(notesInDb).toHaveLength(1);
  });

  test("defaults content to an empty string", async () => {
    const response = await request(app)
      .post("/api/notes")
      .send({ title: "Title only" });

    expect(response.status).toBe(201);
    expect(response.body).toEqual(
      expect.objectContaining({
        data: expect.objectContaining({ content: "" }) as unknown,
      }),
    );
  });

  test("responds with 400 and does not create a note when the title is missing", async () => {
    const response = await request(app)
      .post("/api/notes")
      .send({ content: "No title" });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed.",
        issues: [expect.objectContaining({ path: "title" })],
      },
    });
    expect(await prisma.note.count()).toBe(0);
  });

  test("responds with 400 for unknown fields", async () => {
    const response = await request(app)
      .post("/api/notes")
      .send({ title: "Valid", unexpected: true });

    expect(response.status).toBe(400);
  });

  test("responds with 403 and does not create a note from another origin", async () => {
    const response = await request(app)
      .post("/api/notes")
      .set("Origin", "https://evil.example")
      .send({ title: "Cross-site" });

    expect(response.status).toBe(403);
    expect(await prisma.note.count()).toBe(0);
  });
});

describe("DELETE /api/notes/:id", () => {
  test("deletes the note", async () => {
    const note = await prisma.note.create({ data: { title: "Delete me" } });

    const response = await request(app).delete(
      `/api/notes/${note.id.toString()}`,
    );

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: "Note deleted.", data: null });
    expect(await prisma.note.findUnique({ where: { id: note.id } })).toBeNull();
  });

  test("responds with 404 when the note does not exist", async () => {
    const response = await request(app).delete("/api/notes/999999");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: { code: "NOT_FOUND", message: "Note not found." },
    });
  });
});
