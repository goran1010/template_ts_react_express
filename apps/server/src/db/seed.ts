/* eslint-disable no-console -- CLI seed script: console output is its interface */
import { prisma } from "./prisma.js";

const notes = [
  {
    title: "Welcome",
    content: "This note was created by the seed script.",
  },
  {
    title: "Next steps",
    content: "Replace the notes example with your own models and pages.",
  },
];

async function main() {
  try {
    await prisma.note.deleteMany();
    await prisma.note.createMany({ data: notes });
    console.log(`Seeded ${notes.length.toString()} notes.`);
  } finally {
    await prisma.$disconnect();
  }
}

await main();
