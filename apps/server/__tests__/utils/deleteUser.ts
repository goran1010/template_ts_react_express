import { prisma } from "../../src/db/prisma.js";

async function deleteUser(email: string) {
  await prisma.user.deleteMany({ where: { email } });
}

export { deleteUser };
