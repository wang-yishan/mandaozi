import { seedAdminUsers } from "./admin.seed";
import { seedClasses } from "./classes.seed";
import { seedPhonics } from "./phonics.seed";
import { seedRoadmaps } from "./roadmaps.seed";
import { seedVocabularyIdempotent } from "./vocab.seed";
import { seedWorlds } from "./worlds.seed";

async function main() {
  console.log("Seeding SQLite database...");

  const vocabCount = await seedVocabularyIdempotent();
  console.log(`  vocabulary_words: ${vocabCount}`);

  const roadmaps = await seedRoadmaps();
  console.log(
    `  roadmaps: ${roadmaps.roadmaps}, nodes: ${roadmaps.nodes}, edges: ${roadmaps.edges}, prereqs: ${roadmaps.prereqs}`,
  );

  const phonics = await seedPhonics();
  console.log(
    `  phonics symbols: ${phonics.symbols}, rules: ${phonics.rules}, lessons: ${phonics.lessons}, exercises: ${phonics.exercises}`,
  );

  const admin = await seedAdminUsers();
  console.log(`  admin_users: ${admin.adminUsers}`);

  const worlds = await seedWorlds();
  console.log(
    `  worlds: ${worlds.worlds}, regions: ${worlds.regions}, locations: ${worlds.locations}, scenarios: ${worlds.scenarios}, npcs: ${worlds.npcs}, dialogues: ${worlds.dialogues}, quests: ${worlds.quests}, objectives: ${worlds.objectives}, activities: ${worlds.activities}`,
  );

  const seededClasses = await seedClasses();
  console.log(`  classes: ${seededClasses.classes}`);

  console.log("Seed complete.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
