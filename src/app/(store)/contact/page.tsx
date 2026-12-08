export default function ContactPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">Contact Us</h1>
      <p className="mt-3 text-slate-600">
        Have questions about an order, return, or product? Reach out to our support team.
      </p>
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 space-y-2 text-sm text-slate-700">
        <p><span className="font-semibold">Email:</span> support@onlinedukan.com</p>
        <p><span className="font-semibold">Phone:</span> +91 98765 43210</p>
        <p><span className="font-semibold">Hours:</span> Monday – Saturday, 9:00 AM – 6:00 PM IST</p>
      </div>
    </main>
  );
}
