const faqs = [
  {
    question: "How is the total price calculated?",
    answer: "The package price per person is multiplied by your guest count.",
  },
  {
    question: "When do I pay?",
    answer: "You pay after the event is marked completed, using Pay now in your dashboard.",
  },
  {
    question: "Can I cancel a booking?",
    answer: "Yes, while the booking is still pending. Open your bookings in the dashboard and cancel it.",
  },
  {
    question: "How do I track my event?",
    answer: "Your bookings page shows the current stage, from confirmed to completed.",
  },
  {
    question: "Can I register as a caterer?",
    answer: "New accounts start as customer accounts. An admin can change an account to a manager.",
  },
];

export default function Faq() {
  return (
    <section
      aria-labelledby="faq-title"
      className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24"
    >
      <h2 id="faq-title" className="font-serif text-3xl font-bold sm:text-4xl">
        Frequently asked questions
      </h2>

      <div className="mt-8 divide-y border-y">
        {faqs.map((faq) => (
          <details key={faq.question} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
              {faq.question}
              <span
                aria-hidden="true"
                className="text-2xl leading-none text-primary transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}