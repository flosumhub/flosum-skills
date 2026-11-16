---
name: generate-release-notes
description: >
  Generates detailed release notes for a specific deployment or branch by analyzing
  deployment history, merge jobs, assigned user stories, commit history, and component changes.
  Use this skill when a user requests a detailed explanation of changes included
  in a specific deployment to a Salesforce organization.
---

## When to use

Use this skill in the following situations:

1. A user requests release notes for a specific deployment or branch.
2. A user requests a detailed summary of features, fixes, and other changes deployed to a Salesforce organization.

Do not use this skill when the user only needs a concise overview of branch activity, such as commits, merges, deployments, or other job history. Use an appropriate activity-summary workflow instead.

## Tools

The following MCP tools are required for this task:

1. `list_topologies` — retrieves available topologies that define where the user's data is stored.
2. `get_activity` — retrieves details of a specific job, including deployment job metadata.
3. `list_activity` — retrieves historical jobs, including previous deployments and merge jobs.
4. `list_trackers` — retrieves connected issue trackers and their types.
5. `list_assignments` — retrieves user story assignments associated with branches and merge jobs.
6. `get_assignment` — retrieves detailed descriptions of user story assignments.
7. `list_commits` — retrieves commits within a specified branch and date range.
8. `list_commit_components` — retrieves components added, updated, or deleted by a specific commit.
9. `get_component_version` — retrieves the content of a specific component version.

If multiple MCP servers expose tools with identical names, identify the appropriate server and use its tools consistently throughout the workflow.

## Workflow

### STAGE 1: Specify Required Parameters

Identify the MCP tools available for this task and determine which MCP server provides each required tool.

Collect the following parameters:

- **Topology ID** — identifies the topology containing the relevant deployment and branch data.
- **Deployment Job ID** — identifies the deployment for which release notes must be generated.

If the user does not specify a topology ID or name:

1. Call `list_topologies` to retrieve available topologies.
2. If exactly one topology is returned, use it automatically.
3. If multiple topologies are returned, ask the user to select one.
4. If no topology is returned, inform the user that no available topology was found and stop the investigation.

If the deployment job ID is not provided, ask the user to supply it.

Do not proceed until all required parameters have been identified.

### STAGE 2. Get investigated deployment job details

Call `get_activity` using the provided topology ID and deployment job ID.

Verify that the retrieved job:

- Has the `Deploy` or `Quick Deploy` type.
- Has a successful status.

If the job type is not `Deploy` or `Quick Deploy`, or its status indicates failure, stop the investigation and inform the user that release notes cannot be generated for the specified job.

If the job is valid, remember the following information:

- Deployment job ID.
- Source branch ID.
- Job type.
- Job status.
- Job creation date.

The source branch ID and creation date will be used to identify the commits included in the deployment.

### STAGE 3. Collect information about activities after previous deployment

Call `list_activity` to retrieve jobs created before the investigated deployment and after the previous successful deployment.

Use the following filters:

- Topology ID — the topology identified in STAGE 1.
- Types — `Merge`, `Deploy`, and `Quick Deploy`.
- End date — the creation date of the investigated deployment job.

Retrieve jobs in descending order by job ID, so that the most recent jobs are processed first.

The tool returns a maximum of 200 records per request.

If fewer than 200 records are returned, all relevant historical jobs have been retrieved.

If exactly 200 records are returned and no previous deployment has been found:

1. Identify the oldest job in the current result.
2. Use its creation date as the `endDate` filter for the next request.
3. Retrieve the next batch of jobs.
4. Repeat until a previous successful `Deploy` or `Quick Deploy` job is found, or fewer than 200 records are returned.

When processing the results:

- Identify the most recent successful deployment job preceding the investigated deployment.
- Remember all `Merge` jobs created after that deployment and before the investigated deployment.
- Remember the creation date of the previous successful deployment.
- If no previous deployment is found, use the earliest available historical boundary as the beginning of the investigation period.

Do not include jobs created after the investigated deployment.

### STAGE 4. Collect types of connected trackers

Call `list_trackers` to retrieve all connected issue trackers for the selected topology.

Extract and remember unique tracker type values.

Use only unique tracker types in subsequent `list_assignments` requests.

If no trackers are connected, continue the investigation without user story information.

### STAGE 5. Collect all user stories associated with merge jobs source branches

For each merge job identified in STAGE 3:

1. Identify its source branch ID.
2. Identify its creation date.
3. For each unique tracker type collected in STAGE 4, call `list_assignments`.
4. Retrieve assignments associated with the merge job's source branch that existed before the merge job was created.

The `list_assignments` tool supports only one tracker type per request.

Therefore, make a separate request for every combination of:

- Merge job.
- Source branch.
- Tracker type.

Use the merge job creation date as the upper time boundary when retrieving assignments.

Remember every returned user story assignment and associate it with:

- Its tracker type.
- Its merge job.
- Its source branch.

Avoid treating the same assignment as multiple independent user stories if it is returned more than once.

### STAGE 6. Collect user story descriptions

For every unique user story assignment collected in STAGE 5, call `get_assignment` to retrieve its detailed description.

Associate each retrieved description with the corresponding assignment.

Collect all available information that helps explain the business purpose and scope of the change, including:

- User story title.
- Description.
- Acceptance criteria, if available.
- Related issue or assignment identifiers.
- Other relevant metadata.

Do not invent missing descriptions or assume that an assignment represents a particular feature without supporting information.

### STAGE 7. Collect commits

Call `list_commits` to retrieve commits associated with the source branch identified in STAGE 2.

Use the following filters:

- Source branch ID — the branch associated with the investigated deployment.
- Start date — the creation date of the previous successful deployment.
- End date — the creation date of the investigated deployment.

If no previous successful deployment was found in STAGE 3, use the earliest available investigation boundary.

Remember the following information for every returned commit:

- Commit ID.
- Commit message.
- Commit creation date.
- Author, if available.
- Other relevant metadata.

Ensure that the collected commits belong to the investigated branch and fall within the deployment period.

### STAGE 8. Collect all commit file versions

For every commit collected in STAGE 7:

1. Call `list_commit_components` to retrieve all components affected by that commit.
2. Identify whether each component was added, updated, or deleted.
3. For components with an available version hash, call `get_component_version` to retrieve the corresponding component content.
4. If the component version `fHash` is `null`, interpret this as a component deletion and do not attempt to retrieve its content.

Remember the following information for every affected component:

- Commit ID.
- Component name and type.
- Change operation: added, updated, or deleted.
- Component version hash, if available.
- Component content, if available.

Associate every component change with its originating commit.

Do not assume that a component was deleted solely because its content could not be retrieved. A deletion must be identified using the component version metadata.

### STAGE 9. Analyze and generate release notes

Analyze all information collected during the previous stages and generate release notes using the template provided in `templates/release-notes.md`.

The analysis must correlate three information sources:

1. **User stories** — explain the business purpose and expected behavior of the changes.
2. **Commits** — provide implementation context and identify the changes introduced during the deployment period.
3. **Component versions** — provide technical evidence of the actual Salesforce metadata changes.

When generating release notes:

- Group related technical changes into meaningful features or fixes whenever sufficient evidence exists.
- Use user story descriptions to explain business value and functionality.
- Use commit messages and component changes to provide technical context.
- Distinguish between new functionality, modifications, and deletions.
- Avoid duplicating the same change when it appears in multiple commits or user stories.
- Do not interpret technical changes as business features without supporting evidence.
- Do not invent functionality, business requirements, or implementation details.
- Clearly indicate when relevant information is unavailable or insufficient to determine the purpose of a change.
- Ensure that the final release notes describe only changes within the investigated deployment period.

Follow the structure, formatting, and content requirements defined in `templates/release-notes.md`.

## Resources

- templates/release-notes.md contains a template for final release notes.
