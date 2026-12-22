# GitHub connector

The cloud agent uses the connected GitHub App for `1312Bravo/ai-briefing`. Installation and credentials are managed by GitHub and ChatGPT outside this repository.

`client.py` implements public reads through GitHub's REST API. It supports repository metadata and inline UTF-8 files. Directories, binary files, and responses without inline base64 content are rejected. Anonymous API rate limits apply. These reads do not verify the connected app's permissions. Branch and file writes remain cloud agent operations.

## Current evidence

On 2026-12-22 the integration created and read back both test files on `cloud-workflow-test`.

- [Direct connector test](https://github.com/1312Bravo/ai-briefing/blob/cloud-workflow-test/CLOUD-TEST.md)
- [Scheduled cloud write test](https://github.com/1312Bravo/ai-briefing/blob/cloud-workflow-test/SCHEDULED-TEST.md)

The user selected all repositories for the GitHub App. Recheck access in future runs because installations and permissions can change.

## Write procedure

1. Resolve the repository, branch, and path from the explicit request. Production publishing is undecided, so `write_target` is currently null. The test target is available for requested connection tests.
2. Read the destination file on the chosen branch. Update an existing file using its current blob SHA. Create a file only after establishing that it is absent and the repository is accessible.
3. Validate the proposed content before writing. Report validation belongs to the report workflow. If validation fails, preserve the existing report.
4. Write the file with a descriptive commit message. Serialize writes to the same file.
5. Fetch the written file from the same branch and compare its content with the intended content. Return the commit SHA, content SHA, and GitHub link only after verification.

For a new branch, first inspect whether it already exists. Do not reset a branch over someone else's changes. On a stale SHA conflict, fetch the newest version and reconcile the change before retrying.

## Access failures

`Resource not accessible by integration` means the active integration lacks access for that operation even if the user's account has push permissions. Report the repository and failed operation and have the user review the installed app. Reading a public repository alone does not demonstrate installation access.

Local Git credentials are separate from cloud connector credentials. Keep tokens out of these files and out of report content.
