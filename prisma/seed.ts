import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await argon2.hash("demo1234", { type: argon2.argon2id });

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@demo.com" },
    update: {},
    create: {
      name: "Demo User",
      email: "demo@demo.com",
      passwordHash,
      role: "ADMIN",
    },
  });

  const links = [
    { slug: "launch", destination: "https://vercel.com", title: "Launch announcement" },
    { slug: "docs", destination: "https://nextjs.org/docs", title: "Next.js docs" },
    { slug: "resume", destination: "https://github.com/rehan-143", title: "GitHub profile" },
  ];

  for (const l of links) {
    const link = await prisma.link.upsert({
      where: { slug: l.slug },
      update: {},
      create: { ...l, ownerId: demoUser.id },
    });

    // Seed a few historical clicks so the analytics dashboard isn't empty.
    const clickCount = Math.floor(Math.random() * 40) + 5;
    const clicksData = Array.from({ length: clickCount }).map(() => {
      const daysAgo = Math.floor(Math.random() * 14);
      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - daysAgo);
      return {
        linkId: link.id,
        referrer: ["twitter.com", "linkedin.com", "direct", "google.com"][
          Math.floor(Math.random() * 4)
        ],
        userAgent: "seed-script",
        createdAt,
      };
    });
    await prisma.click.createMany({ data: clicksData });
  }

  console.log("Seed complete. Demo login: demo@demo.com / demo1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
