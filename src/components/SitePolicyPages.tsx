export type PolicyPage = 'privacy' | 'terms' | 'not-found';

const updatedOn = 'December 13, 2026';
const privacyContact = 'privacy@example.com';

export function SitePolicyPage({ page }: { page: PolicyPage }) {
  if (page === 'not-found') {
    return (
      <article className="sage-card mx-auto w-full max-w-3xl space-y-4 p-6 text-center sm:p-10">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#6d48cc] dark:text-violet-300">404</p>
        <h1 className="text-3xl font-black sm:text-4xl">Page not found</h1>
        <p className="mx-auto max-w-xl text-sm leading-6 text-[var(--sage-muted)]">
          That page does not exist. Head back to Cute Qubit and continue exploring.
        </p>
        <a href="/" className="btn-violet inline-flex justify-center px-5 py-3 text-sm">
          Back to Cute Qubit
        </a>
      </article>
    );
  }

  const isPrivacy = page === 'privacy';
  return (
    <article className="sage-card mx-auto w-full max-w-3xl space-y-6 p-5 sm:p-9">
      <header className="space-y-2 border-b border-[var(--sage-border)] pb-5">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-[#6d48cc] dark:text-violet-300">
          Cute Qubit · Hackathon prototype
        </p>
        <h1 className="text-3xl font-black sm:text-4xl">
          {isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
        </h1>
        <p className="text-xs text-[var(--sage-muted)]">Last updated: {updatedOn}</p>
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-5 text-amber-950 dark:text-amber-100">
          This is a draft policy for a hackathon project, not legal advice. Replace the sample contact details and have the final text reviewed before public or commercial use.
        </p>
      </header>

      {isPrivacy ? (
        <div className="space-y-5 text-sm leading-6 text-[var(--sage-muted)]">
          <section className="space-y-2">
            <h2 className="text-lg font-black text-[var(--sage-text)]">Who operates the service</h2>
            <p>Cute Qubit is a quantum-learning prototype operated by RamEater. The current public contact is a placeholder: <a className="font-bold text-[#5e3eb8] underline dark:text-violet-300" href={`mailto:${privacyContact}`}>{privacyContact}</a>.</p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-black text-[var(--sage-text)]">Information the app uses</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>Account details such as your name and email address, plus a server-side password hash when you create an account.</li>
              <li>Learning activity such as course enrollments, lesson and quiz progress, points, and streaks.</li>
              <li>Essential session information in an httpOnly session cookie. In production the cookie is marked Secure and SameSite.</li>
              <li>Browser-local preferences and guest progress, including theme, language, lab state, and your consent choice.</li>
              <li>Basic request information used for security controls such as rate limiting. The app does not intentionally collect sensitive personal information.</li>
            </ul>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-black text-[var(--sage-text)]">AI and analytics</h2>
            <p>Questions, text, or audio you submit to tutor and voice features may be sent to the AI or speech providers configured by the operator to provide those features. Do not submit passwords, payment information, or other sensitive details in prompts.</p>
            <p>Optional Plausible analytics is loaded only after you choose to allow analytics, and only when the operator configures a Plausible site domain. The consent choice is stored in this browser; necessary account sessions continue to work if you decline analytics.</p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-black text-[var(--sage-text)]">Use, retention, and your choices</h2>
            <p>Information is used to operate accounts, save learning progress, protect the service, and provide requested features. Account and progress records are retained while the prototype needs them; a formal retention schedule has not yet been established. You can request access, correction, or deletion by contacting the operator at the placeholder address above.</p>
            <p>Choose “Necessary only” in the consent banner to decline optional analytics. You can reopen your choice at any time using “Cookie preferences” in the footer. The app uses browser storage for preferences and guest progress as well as an essential session cookie for signed-in accounts.</p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-black text-[var(--sage-text)]">Changes</h2>
            <p>This notice may change as the prototype evolves. The “Last updated” date above will be revised when the policy is materially updated.</p>
          </section>
        </div>
      ) : (
        <div className="space-y-5 text-sm leading-6 text-[var(--sage-muted)]">
          <section className="space-y-2">
            <h2 className="text-lg font-black text-[var(--sage-text)]">About these terms</h2>
            <p>Cute Qubit is an educational hackathon prototype operated by RamEater. By using it, you agree to use the service lawfully and responsibly. These draft terms should be reviewed before the project is used commercially.</p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-black text-[var(--sage-text)]">Accounts and acceptable use</h2>
            <p>Keep your account credentials private and provide accurate account information. Do not attempt to access another person’s account or administrative features, disrupt the service, or use the app to violate others’ rights or applicable law.</p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-black text-[var(--sage-text)]">Educational content and availability</h2>
            <p>Simulations, lessons, and AI-generated explanations are provided for learning and may be incomplete or incorrect. They are not professional, scientific, financial, or safety-critical advice. The prototype is provided as available; features and stored data may change, and uninterrupted availability is not guaranteed.</p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-black text-[var(--sage-text)]">Ownership and responsibility</h2>
            <p>Project materials remain with their respective owners. You are responsible for the content you submit and for maintaining access to your account. To the extent allowed by applicable law, the operator is not responsible for indirect loss arising from use of this prototype.</p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-black text-[var(--sage-text)]">Governing law and contact</h2>
            <p>These draft terms are intended to be governed by the laws of India, with disputes handled by a competent court in India, subject to applicable law. Questions about these terms can be sent to the placeholder contact <a className="font-bold text-[#5e3eb8] underline dark:text-violet-300" href={`mailto:${privacyContact}`}>{privacyContact}</a>.</p>
          </section>
        </div>
      )}

    </article>
  );
}
