export const metadata = { title: "Privacy Policy" };

const sections = [
  {
    title: "What we collect",
    text: "Your name and email address, and your profile picture if you sign in with Google. We also store your bookings, payment records and any business details a caterer adds.",
  },
  {
    title: "How we use it",
    text: "To sign you in, manage bookings, show caterer information on package pages and keep payment history.",
  },
  {
    title: "Third party services",
    text: "Google handles Google sign in, SSLCommerz handles payments, and chat messages are processed by the Google Gemini API. Data is stored in MongoDB Atlas, and the app is hosted on Vercel and Render.",
  },
  {
    title: "Your choices",
    text: "You can ask us to correct or delete your account data by contacting us.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-serif text-3xl font-bold sm:text-4xl">Privacy Policy</h1>
      <p className="mt-3 text-muted-foreground">
        CaterPro is a student project. Payments run in SSLCommerz sandbox mode.
      </p>

      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-serif text-xl font-bold">{section.title}</h2>
            <p className="mt-2 leading-7 text-muted-foreground">{section.text}</p>
          </section>
        ))}
        <section>
          <h2 className="font-serif text-xl font-bold">Contact</h2>
          <p className="mt-2 text-muted-foreground">your-email@example.com</p>
        </section>
      </div>
    </div>
  );
}