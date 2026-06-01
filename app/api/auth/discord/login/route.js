import { redirect } from "next/navigation";

export async function GET() {
  redirect(
    "https://discord.com/oauth2/authorize?client_id=1510717446779048109&response_type=code&redirect_uri=https%3A%2F%2Fhostingerdantee.vercel.app%2Fauth%2Fcallback&scope=identify%20guilds"
  );
}