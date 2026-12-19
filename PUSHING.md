# Pushing this repository

The deploy key is `~/.ssh/id_ed25519_house` and git will not pick it up on its own in this environment: a plain
`git push git@github.com:electronator/house-standard.git …` fails with `Permission denied (publickey)` because ssh
offers every key it can find and none of them is the right one. Name the key:

```bash
GIT_SSH_COMMAND="ssh -i ~/.ssh/id_ed25519_house -o IdentitiesOnly=yes -o StrictHostKeyChecking=no" \
  git push git@github.com:electronator/house-standard.git HEAD:refs/heads/main
```

Verify with the same command and `git ls-remote … main`; the sha it prints is the sha to report, not the local
`HEAD`. Recorded here rather than in a message, because the next session reads this file and not the conversation.
