"use client";

const EMAIL = "fahmidhasan516@gmail.com";

const inputClass =
  "mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-primary";

export default function ContactPage() {
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent(data.get("subject"));
    const body = encodeURIComponent(`${data.get("message")}\n\nFrom: ${data.get("name")}`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
      <div>
        <h1 className="font-serif text-4xl font-bold sm:text-5xl">Contact us</h1>
        <p className="mt-4 max-w-md leading-7 text-muted-foreground">
          Have a question about a package, a booking or becoming a catering partner? Write to us.
        </p>
        <dl className="mt-10 space-y-5 text-sm">
          <div>
            <dt className="font-semibold">Email</dt>
            <dd className="text-muted-foreground">{EMAIL}</dd>
          </div>
          <div>
            <dt className="font-semibold">Location</dt>
            <dd className="text-muted-foreground">Dhaka, Bangladesh</dd>
          </div>
        </dl>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border bg-card p-6">
        <label className="block text-sm font-medium">
          Your name
          <input name="name" required minLength={2} maxLength={60} className={inputClass} />
        </label>
        <label className="block text-sm font-medium">
          Subject
          <input name="subject" required minLength={3} maxLength={100} className={inputClass} />
        </label>
        <label className="block text-sm font-medium">
          Message
          <textarea name="message" required minLength={10} maxLength={1000} rows={5} className={inputClass} />
        </label>
        <button
          type="submit"
          className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
        >
          Open in email app
        </button>
      </form>
    </div>
  );
}