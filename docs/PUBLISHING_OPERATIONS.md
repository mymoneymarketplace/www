# MyMoneyMarketplace publication operations

This procedure supplements the approved editorial guide. The owner requires two distinct useful articles per Eastern calendar day, including weekends. Catch-up articles use their actual publication date. Trust pages, calculators and maintenance do not satisfy the article target.

## Durable state and separation of work

`data/publication-ledger.json` on the dedicated `publication-state` branch is the authoritative current ledger of actual article releases and verification evidence. Fetch that version before computing a publishing target; the copy on `main` is the latest snapshot included in a site release. The state branch uses the existing repository and does not trigger the `publish/**` build workflow or the Pages deployment from `main`.

Run `node scripts/publication-ledger.js status --json` against the fetched current ledger at the start of a publishing run. Its daily rows distinguish the daily shortfall from the carried cumulative deficit. Surplus publications can clear an earlier deficit; they do not prepay the next day's minimum.

AI work remains topic selection, authoritative research, writing, original examples, FAQs, image selection and contextual linking. Use the existing JavaScript page modules and licensed-image registry. Do not recreate a published intent. Keep the approved design, disclosure wording, CTA tracking and brand routing.

Deterministic preparation is handled by `scripts/prepare-editorial-release.js`: source validation, existing renderer, shared chrome, sitemap, metadata, image and link checks, calculator tests, and comparison of critical/high content findings with the production baseline. The machine-readable result is `data/release-build-status.json`. A successful preparation is not a deployed publication.

## Normal release

1. Read current `main`, open publishing PRs, `data/releases/current.json`, the build status and the ledger from `publication-state`. Reconcile any successful recent Pages deployment missing from that ledger before computing the next content gap. Finish an existing valid incomplete batch before writing another batch for the same deficit.
2. Create `publish/YYYY-MM-DD-topic` from current `main` using the existing GitHub connection. Add researched modules, category/Resources links, contextual links and registered licensed images. Update `data/releases/current.json` with a unique request ID, actual intended publication date, and the article module paths. Example:

   ```json
   {
     "id": "2026-12-11-example",
     "publication_date": "2026-12-11",
     "articles": [{"module": "content/pages/example.js"}],
     "trust_pages": []
   }
   ```

3. The single `Prepare editorial release` workflow runs on relevant source pushes to `publish/**`. It has a five-minute limit, one job, per-branch concurrency, no scheduled polling and no automatic rerun loop. It uses the existing Node scripts without installing dependencies or fetching image services. It commits generated HTML, sitemap and preparation status back to the publishing branch. The workflow's repository token does not recursively trigger another push workflow.
4. Read the completed workflow result and refreshed branch head. Open or update the PR, inspect applicable checks and merge through the normal GitHub connector with the expected head SHA. Preserve repository protections. Do not use an administrator override. The build workflow itself does not merge into `main`.
5. Wait for the normal GitHub Pages deployment for the actual merge commit. A source branch, prepared artifact, PR or merge alone does not count as successful deployment.
6. Independently GET each new public URL. Verify HTTP 200, the exact canonical and expected article heading/body. Check the public sitemap and image assets. Record deployment and public verification separately; never change a failed or unverified result to success without evidence.
7. In this same execution, persist the release ledger and `data/releases/<release-id>.json` evidence to `publication-state` using a normal commit and an expected-head lease. Record actual date, title, public URL, production commit, deployment run/result and verification status. Re-read and reconcile if another writer advanced the state branch. Do not leave completed-release evidence only in the transient workspace. Copy this current ledger into the next source release so `main` also receives an updated snapshot. State-only commits do not start another Pages build.

For a maintenance release without new articles, set `maintenance:true` and `articles:[]`. This does not advance article counts. The December 10 reliability release exercises this path.

## Recovery after an interrupted run

| Observed state | Required next action |
|---|---|
| Source/request exists, preparation absent | Inspect whether the source push triggered the workflow; dispatch the same workflow on the existing publishing branch if supported. Do not author duplicates. |
| Preparation failed | Read actual job logs, correct the identified source or technical defect, then push the correction once. |
| Preparation passed, PR absent/open | Refresh the branch head, preserve checks, create or merge the existing release normally. |
| Merge exists, Pages in progress | Wait for that commit's deployment. Do not create another content release. |
| Pages failed | Read the failed job logs, fix the specific defect and use the normal release path. Rerun a failed job only when the cause justifies it. |
| Pages succeeded, public checks absent | Verify the actual URLs and record the result. Do not count drafts or invent HTTP status. |
| Public page is stale or missing | Compare the deployed SHA, canonical, route and expected HTML; allow normal edge propagation and repeat only the affected check. |
| Previous calendar target missed | Let the ledger carry the deficit forward and add useful distinct catch-up articles to the next batch. Never backdate. |

Before releasing an unpublished batch carried over from another Eastern calendar day, update its request and new-page publication dates to the actual release day and rebuild. An existing published article keeps its original publication date when edited. Recheck the calendar date before merging if a run crosses Eastern midnight.

The persisted request, branch, generated artifacts, status and canonical state ledger allow a later scheduled run to resume after interruption. If execution ends between deployment and the state commit, the next run must reconcile the recent successful deployment before writing new content. This is not a promise that the ChatGPT scheduler retries a missed invocation. There is no second daily publisher or hidden background worker.

## Schedule and reporting

Use the existing task `6b12f429d20c81919b08bb9b9884815d` at 11 AM America/New_York. Keep one task. Each invocation must recover outstanding release work, meet the remaining daily/cumulative target, advance an economical website improvement when capacity permits, and report actual results.

Daily report: articles deployed, verified public links, daily target/count, cumulative deficit, improvements, sitemap count, PR, production SHA, Pages result, tests and concrete unresolved blockers. Once weekly, retrieve actual Google Search Console/Bing performance and indexing evidence, seven-day publication totals and known incremental infrastructure cost. Do not claim billing figures that are not available.

## Cost and permission controls

Use only existing GitHub/GitHub Pages, native ChatGPT tools, approved images, existing GSC/Bing connections and Clarity. No new paid APIs, subscriptions, wallet funding, billing changes or third-party publication operators. Batch source and site changes. Keep the historical one-time December 8 workflow untouched; the new workflow uses a disjoint `publish/**` branch namespace. Ordinary `main` maintenance pushes do not trigger the preparation workflow.

Do not purchase links or send outreach without specific authorization. Keep city pages removed and held content held. Update articles and tools with actual facts and useful distinctions.

## GitHub behavior references

- [GitHub token trigger behavior](https://docs.github.com/en/actions/concepts/security/github_token)
- [Workflow branch and path filters](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)

The source push triggers preparation; the normal connector merge triggers the existing Pages deployment. These are separate operations with separately reported evidence.
