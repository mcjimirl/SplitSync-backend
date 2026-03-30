import mongoose from "mongoose";
import app from "./app.js";
import { migratePlanIndexes } from "./utils/migratePlanIndexes.js";
import { seedSuperAdmin } from "./utils/seedSuperAdmin.js";

const port = Number(process.env.PORT ?? 4000);

async function bootstrap() {
  const mongoUri = process.env.MONGO_URI ?? "mongodb://127.0.0.1:27017/splitsync";
  await mongoose.connect(mongoUri);
  // eslint-disable-next-line no-console
  console.log(`Connected to MongoDB: ${mongoUri}`);
  await migratePlanIndexes();
  await seedSuperAdmin();
  // eslint-disable-next-line no-console
  console.log("Super admin seed completed");

  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`API running on http://localhost:${port}`);
  });
}

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start server", error);
  process.exit(1);
});
