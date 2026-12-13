/**
 * Customer-facing business facts, kept in one place so product pages, the
 * FAQ, the basket and the footer never contradict each other.
 *
 * Only add facts the business has confirmed. Anything set to `null` is
 * "requires confirmation" and is hidden from customers until it is filled in.
 */
export const STORE_INFO = {
  businessName: "The Obana Company",

  contact: {
    whatsappDisplay: "+44 7538 955246",
    whatsappUrl: "https://wa.me/447538955246",
    instagramHandle: "@theobanacompany",
    instagramUrl: "https://instagram.com/theobanacompany",
  },

  delivery: {
    // Courier-neutral: the shop no longer uses only Royal Mail. The courier for
    // each order is chosen on the admin Packing page and shown on Track your order.
    // The price is shown by checkout, which also applies any delivery offers.
    standardMethod: "tracked delivery",
    standardEstimate: "2–3 working days",
    // Requires confirmation from the business before being shown:
    dispatchTime: null as string | null, // e.g. "Orders placed before 2pm are dispatched the same working day"
    christmasLastOrderDate: null as string | null, // e.g. "Order by 18 December for delivery before Christmas"
    freeDeliveryThreshold: null as string | null, // e.g. "Free UK delivery on orders over £60"
  },

  // Requires confirmation: the returns/refund policy is not published yet.
  returnsPolicy: null as string | null,
} as const
