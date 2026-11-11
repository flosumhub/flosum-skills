import { readdirSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const skillsDir = join(root, "skills");
const distDir = join(root, "dist");

function hasZipBinary() {
  try {
    execSync("zip --version", { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function archiveSkillDir(srcDir, outFile) {
  execSync(`cd "${srcDir}" && zip -rX "${outFile}" .`, { stdio: "inherit" });
}

function archiveSkills() {
  if (!hasZipBinary()) {
    console.error("'zip' binary not found");
  }

  rmSync(distDir, { recursive: true, force: true });
  mkdirSync(distDir, { recursive: true });

  const built = [];

  const dirsWithSkills = readdirSync(skillsDir);
  for (const skill of dirsWithSkills) {
    const skillDir = join(skillsDir, skill);
    if (!existsSync(join(skillDir, "SKILL.md"))) {
      console.log(`SKILL.md not found in ${skillDir}`);
      continue;
    }

    const outName = `${skill}.zip`;
    const outPath = join(distDir, outName);

    console.log(`Archiving of ${outName} started`);

    archiveSkillDir(skillDir, outPath);
    built.push(relative(root, outPath));

    console.log(`Archiving of ${outName} completed`);
  }
}

archiveSkills();
