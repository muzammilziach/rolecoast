import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getOptionalUser } from "@/features/auth/server";

export const instant = false;

export default async function Home() {
  await connection();
  const user = await getOptionalUser();
  redirect(user ? "/dashboard" : "/login");
}
