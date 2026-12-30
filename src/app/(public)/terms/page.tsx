export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-6">
      <h1 className="pm-section-heading text-3xl">Terms &amp; Conditions</h1>
      <div className="pm-card p-6 space-y-4 text-sm text-ink-secondary leading-relaxed">
        <section><h2 className="font-display font-bold text-ink mb-1">1. Roles &amp; Access</h2><p>Accounts default to Buyer. Seller access requires Admin review and approval. Blocked accounts lose access immediately.</p></section>
        <section><h2 className="font-display font-bold text-ink mb-1">2. Licensing &amp; Revenue Split</h2><p>Digital products grant non-exclusive usage rights as described on each listing. Sellers receive 90% net earnings on verified paid sales (10% platform commission).</p></section>
        <section><h2 className="font-display font-bold text-ink mb-1">3. Moderation &amp; Reviews</h2><p>Administrators may reject listings or remove abusive reviews with an explicit moderation reason. Only verified buyers may submit reviews.</p></section>
      </div>
    </div>
  );
}
