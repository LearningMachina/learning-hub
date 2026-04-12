import { GENDER } from "@/models/entities/User";
import { randomUUID } from "crypto";
import path from "path";
import { writeFile, mkdir, unlink } from "fs/promises";

export async function saveAvatar(file: File | null, gender: number) {
  if (!file || file.size === 0) {
    return gender === GENDER.MAN ? "/users/0.png" : "/users/1.png";
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Avatar must be an image");
  }

  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error("Avatar must be smaller than 5MB");
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "png";

  const fileName = `${randomUUID()}.${safeExt}`;
  const uploadDir = path.join(process.cwd(), "public", "users");

  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, fileName), buffer);

  return `/users/${fileName}`;
}

export async function removeAvatar(filename) {
  const oldPath = path.join(process.cwd(), filename);

  try {
    await unlink(oldPath);
  } catch (err) {
    console.error("Old image nor found !");
  }
}
