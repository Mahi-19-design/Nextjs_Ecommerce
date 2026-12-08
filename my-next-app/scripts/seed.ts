import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { UserModel } from "../models/User";
import { ProductModel } from "../models/Product";
import rawProducts from "./product.json";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf-8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

async function seed() {
  loadEnvLocal();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set in .env.local or environment.");
  }

  console.log("Connecting to MongoDB...");
  await mongoose.connect(uri);

  // 1. Seed Admin and Customer accounts (idempotent)
  const adminEmail = "admin@novacart.example";
  const adminPasswordHash = await bcrypt.hash("Admin@12345", 10);
  await UserModel.findOneAndUpdate(
    { email: adminEmail },
    {
      $setOnInsert: {
        name: "NovaCart Admin",
        email: adminEmail,
        password: adminPasswordHash,
        role: "ADMIN",
      },
    },
    { upsert: true, new: true }
  );

  const userEmail = "user@novacart.example";
  const userPasswordHash = await bcrypt.hash("User@12345", 10);
  await UserModel.findOneAndUpdate(
    { email: userEmail },
    {
      $setOnInsert: {
        name: "Demo Customer",
        email: userEmail,
        password: userPasswordHash,
        role: "USER",
      },
    },
    { upsert: true, new: true }
  );

  // 2. Seed Products from scripts/product.json (idempotent upsert by name)
  let insertedOrUpdated = 0;
  for (const item of rawProducts) {
    await ProductModel.findOneAndUpdate(
      { name: item.name },
      { $setOnInsert: item },
      { upsert: true, new: true }
    );
    insertedOrUpdated += 1;
  }

  const totalProducts = await ProductModel.countDocuments();
  console.log(
    `Seed complete: processed ${insertedOrUpdated} catalog items (DB total: ${totalProducts}).`
  );
  console.log(`Admin login: ${adminEmail} / Admin@12345`);
  console.log(`User login:  ${userEmail} / User@12345`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
