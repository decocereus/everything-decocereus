# AI consulting and custom automation

<!-- impeccable:product-schema 1 -->

## What I sell

I help people cut operating costs and get more done with the resources they have. I advise them on where AI is useful, choose tools that fit their business and build a working system they can rely on. It should handle routine operations on its own and ask for a person’s judgment when needed.

A client may need an existing tool configured correctly, a connection between systems or a custom application. The business problem determines which approach I recommend. An audit starts the engagement. The outcome is a system the client owns and can use with little day-to-day supervision.

## Who it’s for

Everyone we want already has something running.

- **Small business owners** with steady work and a routine job that eats the week.
- **Tech and product founders** who want AI inside software people already use.
- **AI founders and teams** whose system mostly works and needs someone to make it reliable.

The buyer may know what is going wrong without knowing what to automate. Many arrive from a direct message, so the first screen has five seconds to say what I do, for whom, who does it and what to do next.

The hero makes the promise. “Three ways I can help” gives each visitor their own way in. About introduces the person they will work with. It doesn’t name employers. Leave the delivery timeline to the process section and career details to the linked portfolio.

Daybreak Café and the people in it are fictional. They illustrate the work and are not client results.

## How the engagement works

These are the operating details for the practice. The public page starts with the audit.

1. **Discovery is private.** Keep this preliminary conversation out of public copy, metadata and the process timeline.
2. **Business audit.** On the first call described on the site, I meet the owner or someone who understands the operation. I ask what causes delays, where money or effort is wasted, how the work runs today and which decisions need judgment. The client does not need to bring an automation idea.
3. **Solution review in 1 to 2 days.** I return within two days of the audit and walk the client through specific solutions on a follow-up call. We compare existing tools, integrations and custom development against their needs. We agree on the build scope and price privately before work starts.
4. **Build and handover within 14 days.** The clock starts when the client and I agree on scope. I build, test and present the completed solution. Show what runs automatically, how the system flags exceptions and how to take over. The client owns the accounts, setup and data.
5. **Maintenance for 30 days.** The first 30 days after handover are included at no additional charge. Continued maintenance is optional and billed separately, by agreement.

## Public copy

- Lead with the outcome. Use first person singular for Amartya. Use “we” for decisions made with the client. Keep the language direct and specific.
- Do not publish pricing, ranges, discounts, fees, refunds or credits. This includes structured data, accessible labels, share images, search snippets and client-side payloads. The page has no pricing configuration.
- Avoid blanket guarantees of savings, hours returned or unattended operation. Explain which tasks run on their own and when someone needs to intervene.
- The primary action is “Book a call”. The current booking destination is https://cal.com/decocereus/intro. Keep it in `src/lib/site.ts`. Never promise an appointment length or describe a separate intro step on the page.
- Delivery is remote. I take calls in UK and US Eastern hours. I can sign an NDA before the call. Contact via amartya@decocereus.com or @decocereus on X.
- Customer-facing messages use wording the client approved. Anything outside that wording waits for approval. I request only the access the work needs. Client data is never used to train AI models.

## Evidence and voice

The founder is Amartya Singh. The introduction covers four years working on bookings, payments and money movement, then explains when to build custom software and when to set up existing tools. Keep it as plain paragraphs. In the hero, describe him by what he does for the client (“I’ll plan it, build it and look after it”), never only as an engineer. Do not turn it into a list of employers or a row of engineering metrics. Do not suggest a current employer. The founder facts in `docs/about-amartya.md` at the repo root are engineering experience, separate from consultancy outcomes.

- Automated wallet setup at a gaming startup, cutting the wait from about 60 seconds to 15. Worked on hotel bookings, payment integrations and airport operations software.
- The failure rate for opening trades on a system he worked on fell from roughly 19% in July 2026 to 3% in September 2026. Keep the period explicit.
- Contributed to developer packages with over 60,000 combined downloads, including releases by teammates.
- Studied Computer Science at King’s College London.

Do not invent clients, testimonials, logos, case studies or performance figures. The sample workflows illustrate how an engagement could work.

## Implementation

The site lives in `apps/agency` and runs at agents.decocereus.com on Vercel project `decocereus-agents`. Edit the three offers, past work, process and FAQ in `src/lib/content.ts`. The page opens with the promise and the working café, followed by the three offers, the apps, About, the process, four questions and the closing invitation. Edit the other page copy in `src/app/page.tsx`. Site identity, metadata and contact details live in `src/lib/site.ts`. JSON-LD describes the professional service, founder and visible FAQ. See `DESIGN.md` for the visual system and social assets.

Search Console uses `GOOGLE_SITE_VERIFICATION`. Analytics use Amartya’s personal PostHog project only when `NEXT_PUBLIC_POSTHOG_KEY` is set. Region comes from `NEXT_PUBLIC_POSTHOG_REGION`. The first-party proxy is `/ingest` and persistence stays in memory.
