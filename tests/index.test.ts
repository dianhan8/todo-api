import { describe, it, expect } from "vitest";
import app from "../src/index.js";

describe('POST /todos', () => {
    it('should success create todo', async () => {
        const res = await app.request('/todos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: "Memasak", status: "pending" })
        });
        expect(res.status).toBe(201);
    })

    it('should error while create todo with unknown status', async () => {
        const res = await app.request('/todos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: "Memasak", status: "todo" })
        })
        expect(res.status).toBe(400)
    })

    it('should error while create todo with empty body', async () => {
        const res = await app.request('/todos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        })
        expect(res.status).toBe(400)
    })
})