const testimonials = [
  {
    name: "Sample customer A",
    event: "Wedding reception",
    quote: "Comparing packages by price per person made planning our guest list much easier.",
  },
  {
    name: "Sample customer B",
    event: "Office lunch",
    quote: "I could see when the booking was accepted and follow each stage after that.",
  },
  {
    name: "Sample customer C",
    event: "Birthday party",
    quote: "Paying from the dashboard after the event was quick and clear.",
  },
];

export default function Testimonials() {
  return (
    <section aria-labelledby="testimonials-title" className="bg-primary/5">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <h2 id="testimonials-title" className="font-serif text-3xl font-bold sm:text-4xl">
          What hosts say
        </h2>
        <p className="mt-3 text-sm text-muted-foreground">
          Sample feedback for demonstration purposes.
        </p>

        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {testimonials.map((item) => (
            <figure key={item.name} className="border-t-2 border-primary pt-6">
              <blockquote className="font-serif text-xl leading-8">
                <p>“{item.quote}”</p>
              </blockquote>
              <figcaption className="mt-4 text-sm">
                <span className="block font-semibold">{item.name}</span>
                <span className="text-muted-foreground">{item.event}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}