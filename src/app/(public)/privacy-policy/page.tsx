export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-6">
      <h1 className="pm-section-heading text-3xl">Privacy Policy</h1>
      <p className="text-sm text-ink-secondary leading-relaxed">
        PixelMart stores only the minimum account, order, and non-sensitive Stripe verification metadata required to operate the marketplace, authorize private file downloads, and prevent fraud.
      </p>
      <div className="pm-card p-6 space-y-4 text-sm text-ink-secondary leading-relaxed">
        <section><h2 className="font-display font-bold text-ink mb-1">1. Authentication Data</h2><p>Identity tokens are verified server-side via Firebase Admin SDK. Passwords are never stored in MongoDB.</p></section>
        <section><h2 className="font-display font-bold text-ink mb-1">2. Payment Privacy</h2><p>Card details are handled exclusively by Stripe Checkout. PixelMart records only sanitized payment IDs, amounts, and settlement status.</p></section>
        <section><h2 className="font-display font-bold text-ink mb-1">3. Private Files</h2><p>Uploaded digital product files are served strictly through authenticated ownership checks.</p></section>
      </div>
    </div>
  );
}
