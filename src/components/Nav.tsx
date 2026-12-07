import { Link } from '@/i18n/navigation';

type NavText = { proof: string; work: string; skills: string; contact: string; switchLabel: string; switchAria: string };

export default function Nav({ t, other }: { t: NavText; other: 'en' | 'vi' }) {
  return (
    <nav className="nav" aria-label="Main">
      <a className="brand" href="#top">NCH</a>
      <ul>
        <li className="hide-sm"><a href="#proof">{t.proof}</a></li>
        <li><a href="#work">{t.work}</a></li>
        <li className="hide-sm"><a href="#skills">{t.skills}</a></li>
        <li><a href="#contact">{t.contact}</a></li>
        <li>
          <Link className="lang" href="/" locale={other} hrefLang={other} aria-label={t.switchAria}>
            {t.switchLabel}
          </Link>
        </li>
      </ul>
    </nav>
  );
}
