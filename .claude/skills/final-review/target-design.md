# Target Design
The steps of check 2 on a feature, in order:

1. Send the `target-designer` subagent these, and nothing else, so its design isn't anchored to the built code or the rest of the Suggested Approach:
   - **The story's behaviors,** numbered, from the Suggested Approach or wherever the note lists them.
   - **The notes repo's path, and the paths** to the note's Meta-Instructions, its Design Handoff sections, its images and its artboards.
   - **The overall design,** if the Suggested Approach holds one, because this review has already judged it.
   - **What kind of code the story builds,** if it builds less than its behaviors depend on, such as only E2E tests for app code outside its scope. Take it from the note's Purpose. Without it, the designer designs everything the behaviors depend on, and every app piece in the target looks missing from the story.
   - **The name and behaviors of each later story that builds on this one,** if there are any: a story whose `blocked-by` names this story and whose design or behaviors add to what it builds. Its behaviors are in its `# From the Split` section or its Suggested Approach. The story's pieces were cut to fit them, so the target has to be too.
2. When its design comes back, read the story's files. List each file under the target piece it fills. A file that fills no piece goes on this list too, marked "no target piece". If the story changed that file only to wire a piece in, such as a layout that mounts a provider, the list entry is enough. Otherwise, the file is also a finding, because the fresh design didn't need its job.
3. Send the list to the `code-critic` subagent: each target piece with its job, and the files listed under it. Tell it the story is already built. Don't pre-judge the code for it.
