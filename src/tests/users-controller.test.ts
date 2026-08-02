import request from "supertest";
import { app } from "@/app";

import { prisma } from "@/database/prisma";
describe("UsersController", () => {
  let user_id: string;

  afterAll(async () => {
    await prisma.user.delete({ where: { id: user_id } });
  });
  it("should create a new user successfully", async () => {
    const response = await request(app).post("/users").send({
      name: "Teste User",
      email: `testuser@exemplo.com`,
      password: "password123",
    });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("id");
    expect(response.body.name).toBe("Teste User");

    user_id = response.body.id;
  });

  it('should throw an error if user with same email already exists', async () => {
        const response = await request(app).post("/users").send({
          name: "Duplicate User",
          email: `testuser@exemplo.com`,
          password: "password123",
        });
        expect(response.status).toBe(400)
        expect(response.body.message).toBe(`User with email already exists`)
  });
  it('show throw a validation error if email is Invalid', async() => {
    const response = await request(app).post("/users").send({
        name: "Teste User",
        email: "invelid-email",
        password: "password123"

    })
    expect(response.status).toBe(400)
    expect(response.body.message).toBe("Validation error");
  });


});
