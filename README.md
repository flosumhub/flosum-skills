# Skills

Skills are folders of instructions, scripts and resource which compatible AI instrument (Claude Web, Claude Code, Codex, and etc.) loads dynamically to improve performance on specialized tasks. Skills teach AI how to do specific tasks in repeatable way. The most preferable way of their use are complex actions like reports creating, analyzing and code writing.

# About This Repository

This repository contains Flosum Devops skills designed to interact with Flosum Devops MCP server. To use any of skills in this repository your AI instrument should be connected with Flosum Devops MCP server.

Each skill is self-contained in its own folder with a `SKILL.md` file containing the instructions and metadata that AI uses. Browse through these skills to get inspiration for your own skills or to understand different patterns and approaches.

# Skill Sets

- [./skills](./skills): Real skills for performing different interactions with Flosum Devops
- [./template](./template): Skill template

# How to use

## Claude Web Example

### Connect Flosum Devops MCP server

1. Open your Flosum Global Settings and configure a Connected App. Choose authorization_code and refresh_token scopes. Don't forget to specify a callback url (or redirect url in AI documentation). For Claude Web it is https://claude.ai/api/mcp/auth_callback.
2. Open your Claude Web.
3. Open Customize -> Connectors tab.
4. Press Add.
5. Specify MCP server url (for example https://devops-us.flosum.app) and complete connection. If you are asked to login into Flosum do it.

### Register skills

1. Open the skills repository and open latest release. It can be found on right side bar.
2. In Assets section find skills you want to use and download them. They are stored in form of archived because Claude Web accepts such format.
3. Open your Claude Web.
4. Open Customize -> Skills tab.
5. Press Add -> Upload a skill.
6. Choose a skill archive and complete uploading.
7. Repeat steps 5 and 6 for all skills you downloaded.
8. Now you are able to use all added skills.

## Codex Example

With minor changes this example will work for other AI CLI's.
