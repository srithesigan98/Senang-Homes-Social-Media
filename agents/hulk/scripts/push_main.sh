#!/usr/bin/env bash
# Push the commit just made to main, retrying when another job pushed first. If the posting history
# isn't saved, the next run posts the same thing again, so give up only after 3 tries, and loudly.
for try in 1 2 3; do
  git pull --rebase --autostash origin main && git push origin HEAD:main && exit 0
  git rebase --abort 2>/dev/null || true
  sleep $((try * 5))
done
echo "::error::Could not save the posting history to main. Add this run's posts by hand or they will go out again."
exit 1
