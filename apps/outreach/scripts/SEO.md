# Outreach search reports

The signed-in /seo page reads Google Search Console through the read-only webmasters scope. Web results use 180 calendar days ending three days before the current Pacific date. The daily report provides totals independently of the landing page and query reports. Google may omit queries. Rank is impression-weighted. A hostname filter prevents double counting a parent domain shared by several sites. Agents is limited to the homepage.

## Reading the reports

Choose 7, 14, 28 or 90 days to compare with the preceding period of equal length. Check the reporting-day counts before interpreting changes. The Queries tab groups queries within a hostname, shows the page with the most impressions and flags average positions 5 through 20. Low CTR uses a starting heuristic of at least 100 impressions and less than 2% CTR.

The Indexing tab reads Google’s URL Inspection results for public paths from the crawl and the sitemaps listed for that host. Missing submissions, missing permissions and unknown coverage are distinct states. The Link plan tab groups pages by task with their average embedding similarity. Directory tiles and navigation are excluded from downward editorial link warnings.

Fortnightly uses the last completed 14-day search window, anchored to December 24, 2026. The authenticated report combines those results with the latest health and crawl evidence. It presents up to three distinct URLs, ordered by coverage, sitemap and query evidence before link suggestions. It updates inside Outreach without sending messages.

## Google access

1. Enable Search Console API in the Google Cloud project for your desktop OAuth client. Use the account that can read the products in Search Console. For ongoing refresh, use a production or internal consent screen. External testing grants can expire after seven days.
2. From apps/outreach on Astra run `umask 077; dir=$(mktemp -d); node scripts/connect-search.mjs "$dir/grant"`. The helper uses the local gog desktop client by default. Set GSC_DESKTOP_CLIENT to a Google desktop OAuth JSON file to override it. Open the printed loopback URL on the same machine and approve the read-only scope. Do not copy the callback URL into logs or chat.
3. With approval, store the grant file contents as the sensitive production variable GSC_OAUTH on decocereus-outreach. Set a strong, random server-only CRON_SECRET for the Vercel cron. Verify the linked project first because the repository root may point to the portfolio. Remove the temporary grant file after upload. Redeploy Outreach and verify its authenticated dashboard and the cron handler. Reauthorize to replace a revoked grant.

Vercel calls /api/seo/sync daily during the 14 UTC hour. Both the job and the authenticated dashboard populate a shared six-hour cache. Open dashboards request a refresh each hour. An unauthorized call to the cron route returns 401. When the grant is unavailable, the site still shows crawl and link data. CSV comparisons are local to the browser.

## Refresh public pages

Run `python3 scripts/crawl.py` on Astra, followed by `pnpm exec ultracite fix src/app/seo/audit.json`. Review the diff. The script uses macOS NaturalLanguage sentence embeddings, fetches static public HTML and limits each host to 150 pages. It does not execute scripts, follow redirects, or visit private outreach pages. Expand SITES, tier rules and TOPICS when adding products. Allow new agency paths explicitly.

A suggested link must share an intent group and pass a cosine threshold of 0.50. The strongest eligible destination per source wins. Tier numbers must stay the same or decrease. Existing links down are shown separately. Check the surrounding copy before using any suggestion. No public pages are modified by this process.
