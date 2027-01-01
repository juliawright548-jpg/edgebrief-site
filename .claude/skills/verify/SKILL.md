---
name: verify
description: Build the Edgebrief site, check it in a real browser, try to break the change, and report what happened. Use before merging any change to this repository, and after a deploy.
---
# Verify the site

A merge to `main` goes live on https://edgebrief.us in about three minutes, so check first.

1. **Build** outside the repository (there is no .gitignore for `_site`):
   `bundle install && bundle exec jekyll build -d /tmp/edgebrief-build`
2. **Run the browser check:** `node .claude/skills/verify/check.js /tmp/edgebrief-build`
   It opens every linked page at phone width, checks that the site says it is closed to new customers and offers nothing, and tries hostile links.
   It needs Playwright with Chromium, which Claude's cloud environment already has.
3. **Look at the change.** Take a screenshot of each changed page at phone and desktop width and read it.
   For a pricing report, open every source link and confirm the figures and dates.
4. **Try to break it.** Think of what this change could get wrong that the script doesn't cover, and test that.
5. **Review the diff** with `/code-review` if scripts, page policy or build files changed.
6. **After the merge,** wait for the deploy and run `node .claude/skills/verify/check.js https://edgebrief.us`.

Report what you ran, what it showed and what you did not check. If a check fails, say so and don't merge.

## Easy to get wrong
- Any `.md` file added here is published to the public website unless `_config.yml` excludes it. This repository is public too. Internal notes belong in the private `edgebrief` repository.
- Each page's Content-Security-Policy blocks inline scripts and unlisted hosts. Put scripts in files.
- Edgebrief stopped on 2027-01-01 (Julia). The site offers no plans, prices or samples. To reopen, revert the pull request that closed it, which also restores the old checks; `plans.js` and `thanks.js` are kept for that and no page loads them.
- The Cloudflare "Workers Builds" check has failed on every pull request seen so far (#9 to #12) while `main` deploys fine. The cause is not known, and its log is only in Cloudflare. Don't rely on it either way: use steps 1 and 2 before the merge and step 6 after.
