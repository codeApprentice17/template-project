// Sets up the GitHub repository: branch protection, a develop branch for full projects, and whatever turns
// publishing on. Needs the GitHub CLI, signed in: "npm run setup:github".
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const run = (command, args, input) => execFileSync(command, args, { encoding: "utf8", input }).trim();
const gh = (...args) => run("gh", args);
const { type, level } = JSON.parse(readFileSync("package.json", "utf8")).template ?? {};
if (!level) throw new Error('Run "npm run setup" first.');
const full = level === "full";
const repo = gh("repo", "view", "--json", "nameWithOwner", "--jq", ".nameWithOwner");

if (full && !run("git", ["ls-remote", "--heads", "origin", "develop"])) {
  run("git", ["fetch", "origin", "main"]);
  run("git", ["push", "origin", "origin/main:refs/heads/develop"]);
  console.log("Created the develop branch.");
}

const NAME = "Protect branches";
if (gh("api", `repos/${repo}/rulesets`, "--jq", ".[].name").split("\n").includes(NAME)) {
  console.log("Branch protection is already there.");
} else {
  const include = ["refs/heads/main", ...(full ? ["refs/heads/develop"] : [])];
  const ruleset = {
    name: NAME,
    target: "branch",
    enforcement: "active",
    conditions: { ref_name: { include, exclude: [] } },
    rules: [
      { type: "deletion" },
      { type: "non_fast_forward" },
      { type: "pull_request", parameters: {
        required_approving_review_count: 0, dismiss_stale_reviews_on_push: false, require_code_owner_review: false,
        require_last_push_approval: false, required_review_thread_resolution: false
      } },
      { type: "required_status_checks", parameters: {
        strict_required_status_checks_policy: false, required_status_checks: [{ context: "Tests" }]
      } }
    ]
  };
  try {
    run("gh", ["api", `repos/${repo}/rulesets`, "--method", "POST", "--input", "-"], JSON.stringify(ruleset));
    console.log("Protected the branches.");
  } catch {
    console.log("Could not protect the branches. A private repository needs a paid GitHub plan for this.");
  }
}

if (full && type === "local" && process.argv.includes("--pages")) {
  try {
    gh("api", `repos/${repo}/pages`, "--method", "POST", "-f", "build_type=workflow");
  } catch {
    console.log("Could not turn on Pages; check Settings > Pages (it may be on already).");
  }
  gh("variable", "set", "PUBLISH_PAGES", "--body", "true");
  console.log("The next merge into main publishes the app.");
}

const project = full && existsSync(".firebaserc") && JSON.parse(readFileSync(".firebaserc", "utf8")).projects?.default;
if (project) {
  gh("variable", "set", "FIREBASE_PROJECT", "--body", project);
  console.log(`Deployment is on for ${project}. It needs the FIREBASE_SERVICE_ACCOUNT secret; see SETUP.md.`);
}
