
const request = require("supertest");
const app = require("../app");

describe("User Profile Application", () => {

    test("Health endpoint returns HTTP 200", async () => {
        const response = await request(app).get("/health");

        expect(response.statusCode).toBe(200);
        expect(response.body.status).toBe("healthy");
    });

    test("Frontend is available", async () => {
        const response = await request(app).get("/");

        expect(response.statusCode).toBe(200);
        expect(response.text).toContain("User Profile");
    });

    test("Unknown endpoint returns HTTP 404", async () => {
        const response = await request(app)
            .get("/invalid-endpoint");

        expect(response.statusCode).toBe(404);
    });

    test("Readiness fails without database connection", async () => {
        const response = await request(app).get("/ready");

        expect(response.statusCode).toBe(503);
        expect(response.body.database).toBe("disconnected");
    });

});
