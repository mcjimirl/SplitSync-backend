import { PlanModel } from "../models/Plan.js";

type IndexInfo = {
  name: string;
  key: Record<string, number>;
  unique?: boolean;
};

export async function migratePlanIndexes() {
  // If an old unique index exists on userId, it prevents multiple plans per user.
  // We remove it safely if found.
  const indexes = (await PlanModel.collection.indexes()) as IndexInfo[];
  const candidates = indexes.filter((idx) => idx.unique && Object.keys(idx.key).length === 1 && idx.key.userId === 1);

  for (const idx of candidates) {
    // eslint-disable-next-line no-console
    console.log(`Dropping legacy unique index on plans: ${idx.name}`);
    await PlanModel.collection.dropIndex(idx.name);
  }
}

