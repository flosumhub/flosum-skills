---
name: template-skill
description: >
  Describe what this skill does and when it should be used.
  Include the primary user intent and relevant trigger conditions.
metadata:
  internal: true
---

## When to use

Describe the situations in which this skill should be activated.

Specify any important exclusions to avoid incorrect activation.

## Tools

List MCP tools relevant to this workflow, if any.

For tools you want to use in not standard way provide additional description.

Do not assume a tool is available unless it is exposed by the environment.

## Output rules

A set of rules describing which data should not or should be added in skill result.
If result format is too complex move it in separate file and add in Resources section.

## Workflow

Describe how to accomplish the task.

Include, where relevant:

1. Input requirements and data to collect.
2. Steps for processing or analyzing the data.
3. Conditions for selecting different execution paths.
4. Validation of intermediate or final results.

Keep the workflow flexible unless a strict sequence is necessary.

## Output requirements

Describe the expected final result.

Specify required content, structure, format, and quality criteria.

## Error handling

Describe how to handle missing data, unavailable tools,
failed operations, and uncertain results.

Never fabricate data or claim an operation succeeded without evidence.

## Resources

List relevant files bundled with this skill, if any.

Explain when each file should be used.

Use relative paths, for example:

- references/REFERENCE.md
- assets/example.json
- scripts/validate.py

Omit this section if no resources are needed.
