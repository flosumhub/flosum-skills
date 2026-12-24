# Flosum DevOps skills

These skills give AI assistants repeatable workflows for working with Flosum DevOps. Each skill lives in its own directory and uses a `SKILL.md` file for instructions and metadata.

The skills in this repository follow the open [Agent Skills format](https://agentskills.io/home) and are compatible with any CLI or web interface that supports it. Running the workflows requires a connection to the Flosum DevOps MCP server.

- [Generate release notes](skills/generate-release-notes/SKILL.md) summarizes changes in a Salesforce deployment or branch using deployment history, work items, commits, and metadata changes.
- [Skills directory](skills/) contains the installable skills.
- [Skill template](templates/) provides a starting point for writing a skill.

## Using a skill

### Claude and ChatGPT

For how to download a skill and add it to Claude or ChatGPT, see [Building Skills for the DevOps MCP Server](https://docs.flosum.com/devops/ai-features/mcp-server/building-skills-for-the-devops-mcp-server#adding-a-skill-to-your-ai-assistant) in the Flosum documentation. The article also links to the instructions for connecting each one to the Flosum DevOps MCP server and explains how to build your own skill from the template.

### Codex CLI

Before you start, get the full MCP server URL for your Flosum environment, including any required path. If your environment uses a pre-registered OAuth client, create a Connected App in Flosum Global Settings for the authorization code flow and allow refresh tokens, as described in [Creating a Connected App for MCP Access](https://docs.flosum.com/global-settings/security/connected-apps/creating-a-connected-app-for-mcp-access).

1. If you are registering a fixed redirect URL, add these top-level settings to `~/.codex/config.toml` and register `http://127.0.0.1:43123/callback` in the Flosum Connected App. You can use a different free port if you update both settings and the Connected App.

   ```toml
   mcp_oauth_callback_port = 43123
   mcp_oauth_callback_url = "http://127.0.0.1:43123/callback"
   ```

2. Register the MCP server and complete OAuth sign-in if prompted. Use `codex mcp login flosum` if you still need to sign in.

   ```bash
   codex mcp add flosum --url '<flosum-mcp-url>'
   codex mcp login flosum
   ```

   For a pre-registered client, pass `--oauth-client-id` to `codex mcp add`. Pass `--oauth-client-secret` if the Connected App issued a secret.

3. With Node.js and npm installed, run this command from your project directory to install the release-notes skill. Add `-g` to install it for your user account.

   ```bash
   npx skills add https://github.com/flosumhub/flosum-skills.git -a codex --skill generate-release-notes
   ```

4. In Codex, run `/mcp` to check the connection, then ask for release notes for a specific Flosum deployment or branch.

### Other AI tools

Other AI tools that support Agent Skills and remote MCP servers can also run these skills. Connect the tool to the Flosum DevOps MCP server, and then add the skill as described in the tool's documentation.

## Contributing

Make all repository changes on a separate branch created from `main`. Open a pull request and merge the changes into `main` through that pull request.

### Skill structure

Create new skills only under `skills/`. Give each skill its own directory, `skills/<skill-name>/`, and follow the [skill template](templates/SKILL.md).

- Put `SKILL.md` at the root of the skill directory. Start it with YAML front matter containing `name` and `description`. Match `name` to the directory name and explain in `description` what the skill does and when to use it.
- In the body of `SKILL.md`, describe when to use the skill, the workflow, output rules and requirements, and how to handle errors. List the MCP tools the skill needs and explain when to use each one.
- Keep any supporting files inside the skill directory, for example in `templates/`, `references/`, `examples/`, `assets/`, or `scripts/`. If the skill includes supporting files, document their purpose and reference them using paths relative to the skill directory.

### Publishing a release

After the pull request is merged into `main`, run the [Release workflow](.github/workflows/release.yaml) in GitHub Actions.

1. Open **Actions → Release → Run workflow**.
2. Select `main`, enter a new release tag such as `v1.2.0`, and click **Run workflow**.
3. Once the workflow succeeds, open the GitHub release for that tag and verify that its **Assets** include one ZIP archive per skill.

The workflow builds the ZIP archives from `skills/`, tags the selected commit, creates a GitHub release, and attaches the archives.
