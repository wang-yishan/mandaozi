import { seedAdminUsers } from "./admin.seed";
import { seedPhonics } from "./phonics.seed";
import { seedRoadmaps } from "./roadmaps.seed";
import { seedVocabularyIdempotent } from "./vocab.seed";

async function main() {
  console.log("Seeding SQLite database...");

  const vocabCount = seedVocabularyIdempotent();
  console.log(`  vocabulary_words: ${vocabCount}`);

  const roadmaps = seedRoadmaps();
  console.log(
    `  roadmaps: ${roadmaps.roadmaps}, nodes: ${roadmaps.nodes}, edges: ${roadmaps.edges}, prereqs: ${roadmaps.prereqs}`,
  );

  const phonics = seedPhonics();
  console.log(
    `  phonics symbols: ${phonics.symbols}, rules: ${phonics.rules}, lessons: ${phonics.lessons}, exercises: ${phonics.exercises}`,
  );

  const admin = await seedAdminUsers();
  console.log(`  admin_users: ${admin.adminUsers}`);

  console.log("Seed complete.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
