export const ORDERS = [
  {
    auto: [
      "All 12 bags are available.",
      "The system reserves the bags, creates a shipping label and sends the tracking link using your approved email.",
    ],
    id: "ready",
    label: "All clear",
    manual: [
      "Check the order, then book the courier.",
      "You verify the payment, check the shelves against open orders, reserve 12 bags and copy the customer’s address into the courier’s site.",
    ],
    status: "Label ready",
  },
  {
    auto: [
      "Only 8 of the 12 bags are available.",
      "Four are reserved for another customer. The system holds the shipment, alerts the warehouse and drafts an email for you to approve.",
    ],
    id: "stock",
    label: "Short on stock",
    manual: [
      "The shelf count is misleading.",
      "You see 12 bags. You have to check other orders to find the 4 already reserved, stop the shipment and contact the customer.",
    ],
    status: "4 bags short",
  },
  {
    auto: [
      "The postcode is missing.",
      "The system reserves the 12 bags, pauses the shipping label and drafts a request for the missing postcode. You review it before it goes out.",
    ],
    id: "address",
    label: "Missing postcode",
    manual: [
      "The courier won’t accept the address.",
      "You check the original order, email the customer for the postcode and keep track of the shipment until they reply.",
    ],
    status: "Address needed",
  },
] as const;
