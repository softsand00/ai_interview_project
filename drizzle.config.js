import { defineConfig } from "drizzle-kit";
export default defineConfig({
 
  dialect: "postgresql",
  schema: "./utils/schema.js",

  dbCredentials: {
    url: 'postgresql://neondb_owner:npg_bwQP5NtqWA9l@ep-solitary-fog-a400g75n-pooler.us-east-1.aws.neon.tech/ai-interview-mocker?sslmode=require&channel_binding=require',
  }
});