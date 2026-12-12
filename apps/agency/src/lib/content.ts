export const CHAPTERS = [
  {
    copy: "I help businesses cut costs and take on more work with AI. I can automate a single workflow or build a custom platform that connects your whole operation.",
    emphasis: "automating.",
    heading: "I’ll tell you what’s worth ",
    weight: 1.0,
  },
  {
    copy: "Leo and Maya run an online store. After another Monday spent checking orders line by line instead of planning their next campaign, Leo calls me for help.",
    emphasis: "don’t add up.",
    heading: "Leo’s sales numbers ",
    weight: 1.18,
  },
  {
    copy: "On our audit call, Leo shares his screen. I trace the problem to two Shopify exports he pastes into Google Sheets. Both files include Friday’s orders.",
    emphasis: "two duplicate orders.",
    heading: "We find ",
    weight: 1.12,
  },
  {
    copy: "Two days later, I show them how I’d match orders by ID, check refunds in Stripe and use AI to draft the summary. We agree on the plan.",
    emphasis: "keep their spreadsheet.",
    heading: "They can ",
    weight: 1.14,
  },
  {
    copy: "Before handover, I check the system against last week’s files. It finds 146 orders in 148 rows, exactly what Leo and Maya counted by hand.",
    emphasis: "the workflow.",
    heading: "I build and test ",
    weight: 1.04,
  },
  {
    copy: "I connect their store, payment records and reporting tools. Now Maya gets a weekly draft in Slack, with the numbers and a summary of what changed.",
    emphasis: "arrives in Slack.",
    heading: "Their report ",
    weight: 0.91,
  },
  {
    copy: "We try a refund with no matching order. The system holds the report while I walk Maya through finding the order, linking the refund and approving the draft.",
    emphasis: "how it works.",
    heading: "I show Maya ",
    weight: 1.18,
  },
  {
    copy: "Maybe you’re counting stock after closing, juggling sponsor deadlines or chasing an invoice that’s already been paid. I can help with those jobs too.",
    emphasis: "your time?",
    heading: "What’s taking up ",
    weight: 1.16,
  },
  {
    copy: "Tell me which part of your week you dread. I’ll answer your questions and find a way to take that work off your hands.",
    emphasis: "the work you love.",
    heading: "More time for ",
    weight: 1.07,
  },
] as const;

export const EXAMPLES = [
  {
    body: "Leo and Maya spend Monday mornings reconciling orders and refunds across two exports.",
    changed:
      "The draft stays private until Maya matches the refund to an order.",
    display: "Monday sales report",
    how: "I connect their accounts, match orders by ID and check the figures. AI drafts the summary, and Maya decides when it’s ready to share.",
    id: "team",
    name: "Small teams",
    normal: "The totals match. The report is ready for Maya’s approval.",
    option: "One refund is unmatched",
    rows: [
      ["Rows imported", "148"],
      ["Duplicate rows", "2"],
      ["Distinct orders", "146"],
    ],
    title: "Start the meeting with the numbers ready.",
    tools: ["shopify", "stripe", "googlesheets", "slack"],
  },
  {
    body: "The owner sells beans online and in the café. The stock count includes bags already promised to customers.",
    changed: "17 bags short. Review an order for 3 cases of 6.",
    display: "Coffee bean reorder",
    how: "I combine those records and draft the order in full cases of six. She can change the quantities before it goes to the supplier.",
    id: "shop",
    name: "Shop owners",
    normal: "11 bags short. Review an order for 2 cases of 6.",
    option: "A delivery is delayed",
    rows: [
      ["Available after reservations", "19 bags"],
      ["Due before cutoff", ["6 bags", "No delivery"]],
      ["Target stock", "36 bags"],
    ],
    title: "Reorder before the shelf is empty.",
    tools: ["shopify", "googlesheets"],
  },
  {
    body: "A sponsor wants a video on June 12. The creator promised another brand she wouldn’t promote competing headphones until June 16.",
    changed:
      "The date works. Hold June 18 and prepare a confirmation for review.",
    display: "Sponsorship calendar",
    how: "I connect her inbox to the deal tracker. When dates change, the system checks the terms she’s recorded and drafts a reply for her approval.",
    id: "maker",
    name: "Creators",
    normal: "The dates clash. Draft a reply suggesting June 16 or later.",
    option: "Move the video to June 18",
    rows: [
      ["Category", "Headphones"],
      ["Requested date", ["June 12", "June 18"]],
      ["Exclusivity ends", "June 15"],
    ],
    title: "Catch a clash before you say yes.",
    tools: ["gmail", "googlecalendar", "googlesheets"],
  },
  {
    body: "An illustrator has an overdue invoice in Xero. Before sending a reminder, he checks for a recent payment and reads the client’s last email.",
    changed: "Hold the reminder and ask the illustrator to review the dispute.",
    display: "Invoice 1047",
    how: "I set up a check for recent payments and disputes. Routine reminders use wording he’s approved. Anything unclear goes back to him.",
    id: "artist",
    name: "Freelancers",
    normal: "Cancel the reminder. The payment cleared yesterday.",
    option: "Try an unpaid, disputed invoice",
    rows: [
      ["Due date", "14 days ago"],
      ["Payment in Stripe", ["Matched", "None"]],
      ["Client reply", ["Receipt requested", "Disputed amount"]],
    ],
    title: "Stop chasing people who’ve paid.",
    tools: ["xero", "stripe", "gmail"],
  },
] as const;

export const STEPS = [
  {
    body: "I walk through a recent job with you or someone on your team. I trace where the time goes, what it costs and where mistakes creep in.",
    title: "Business audit",
    when: "First call",
  },
  {
    body: "I come back with a recommendation and explain why I’d choose it. We agree on what I’ll build and how we’ll check it works.",
    title: "Review the options",
    when: "In 1 to 2 days",
  },
  {
    body: "Within 14 days of agreeing on scope, I build and test the workflow, set it up in your accounts and show you how to use it.",
    title: "Build and handover",
    when: "Within 14 days",
  },
  {
    body: "I look after the system and fix issues for 30 days after handover. You can arrange ongoing maintenance with me separately.",
    title: "Maintenance",
    when: "30 days included",
  },
] as const;

export const FAQ = [
  {
    answer:
      "A spreadsheet you rebuild each week, an order that went wrong or an email you keep rewriting will do. You don’t need a technical brief.",
    headline: "One real example is enough.",
    question: "What should I bring to the audit?",
  },
  {
    answer:
      "I’ll estimate how much time the work takes and what it costs when something goes wrong. If a simpler change would solve it, I’ll say so.",
    headline: "We start with what it costs you today.",
    question: "How do we know it’s worth doing?",
  },
  {
    answer:
      "Sometimes an existing feature is enough. If your tools don’t talk to each other, I can connect them or build software that fits your workflow.",
    headline: "I start with what you already use.",
    question: "Will I need to change tools?",
  },
  {
    answer:
      "We test both the normal path and the exceptions. An approved reminder can go out automatically. A disputed invoice stops for your review.",
    headline: "You decide which steps need approval.",
    question: "How much will I need to supervise?",
  },
  {
    answer:
      "You own the setup, your accounts and your data. I only ask for the access the work needs. Your data is never used to train AI models. I can sign an NDA before our call.",
    headline: "You keep control.",
    question: "Who owns the system and the data?",
  },
  {
    answer:
      "Maintenance is included for 30 days after handover. After that you can run it yourself or arrange continued maintenance with me separately.",
    headline: "I stay involved for the first 30 days.",
    question: "What happens after the build?",
  },
] as const;
