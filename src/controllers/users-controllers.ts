import { Request, Response } from "express";
import { z } from "zod";
import { hash } from "bcrypt";
import { prisma } from "@/database/prisma";
import { AppError } from "@/utils/AppError";
class UsersController {
    async create(request: Request, response: Response) {
        const bodySchema = z.object({
            name: z.string().trim().min(1, "Name is required"),
            email: z.string().email("Invalid email"),
            password: z.string().min(6, "Password must be at least 6 characters"),
        });
        const { name, email, password } = bodySchema.parse(request.body);
        const userWithSameEmail = await prisma.user.findUnique({
            where: { email },
        })
        if (userWithSameEmail) {
            throw new AppError(`User with email already exists`, 400);
        }
        const hashedPassword = await hash(password, 8);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
            },
        });

        const {password: _, ...userWithoutPassword} = user; //aqui estamos desestruturando o objeto user para remover a propriedade password e criar um novo objeto userWithoutPassword que contém todas as outras propriedades do usuário, exceto a senha. Isso é feito para garantir que a senha não seja enviada de volta na resposta da API, aumentando a segurança dos dados do usuário.
        return response.status(201).json(userWithoutPassword);
    }
}

export { UsersController };
