import Link from "next/link";
import styles from "./Doors.module.css";

/** Porte blindée d'un club clandestin : deux yeux derrière le judas. */
function ClubDoor() {
  return (
    <svg viewBox="0 0 160 330" className={styles.leaf} aria-hidden="true">
      <rect width="160" height="330" rx="6" fill="#2a3170" />
      <rect x="9" y="9" width="142" height="312" rx="3" fill="#1d2356" />
      <g fill="#4a55ab">
        {[22, 118, 212, 308].flatMap((y) => [20, 140].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" />))}
      </g>
      <rect x="34" y="72" width="92" height="38" rx="5" fill="#4a55ab" />
      <rect x="40" y="78" width="80" height="26" rx="3" fill="#0a0c22" />
      <g className={styles.eyes}>
        <path d="M48 91q11-11 22 0-11 9-22 0Z" fill="#ff9acb" />
        <path d="M90 91q11-11 22 0-11 9-22 0Z" fill="#ff9acb" />
        <circle cx="61" cy="91" r="4" fill="#0a0c22" />
        <circle cx="103" cy="91" r="4" fill="#0a0c22" />
      </g>
      <rect x="126" y="176" width="9" height="46" rx="4.5" fill="#ff6cb0" />
      <path d="M24 262h112M24 274h112M24 286h112" stroke="#141a45" strokeWidth="4" />
    </svg>
  );
}

/** Porte de chaumière : la lune et la forêt par la lucarne. */
function CottageDoor() {
  return (
    <svg viewBox="0 0 160 330" className={styles.leaf} aria-hidden="true">
      <path d="M0 330V80a80 80 0 0 1 160 0v250Z" fill="#5b4130" />
      <path d="M9 324V82a71 71 0 0 1 142 0v242Z" fill="#6f503a" />
      <path d="M44 20v304M80 11v313M116 20v304" stroke="#4d3627" strokeWidth="3" />
      <circle cx="80" cy="92" r="40" fill="#4d3627" />
      <clipPath id="lucarne"><circle cx="80" cy="92" r="33" /></clipPath>
      <g clipPath="url(#lucarne)">
        <rect x="40" y="50" width="80" height="80" fill="#1d3f4a" />
        <circle cx="90" cy="82" r="15" fill="#e4ebff" />
        <path d="M44 130l12-34 12 34ZM62 130l11-26 11 26ZM98 130l12-38 12 38Z" fill="#0e211f" />
        <path d="M80 130v-12l-3-9 5 3 7-2 9 8-7 1 2 11Z" fill="#0e211f" />
      </g>
      <g fill="#2f231b">
        <path d="M0 172h70q9 6 0 12H0ZM0 282h70q9 6 0 12H0Z" />
        <circle cx="130" cy="222" r="11" fill="none" stroke="#2f231b" strokeWidth="5" />
      </g>
    </svg>
  );
}

export function Doors() {
  return (
    <nav className={styles.hall} aria-label="Choix du jeu">
      <Link href="/undercover" className={`${styles.door} ${styles.club}`}>
        <span className={styles.sign}>Undercover</span>
        <span className={styles.frame}><ClubDoor /></span>
        <span className={styles.pitch}>Démasque l’intrus</span>
      </Link>
      <Link href="/loup-garou" className={`${styles.door} ${styles.cottage}`}>
        <span className={styles.sign}>Loup-Garou</span>
        <span className={styles.frame}><CottageDoor /></span>
        <span className={styles.pitch}>Survis à la nuit</span>
      </Link>
    </nav>
  );
}
