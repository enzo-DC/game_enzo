import { Logo } from "@/ui/art/Wordmark";
import { Doors } from "@/ui/home/Doors";
import { InstallHelp } from "@/ui/home/InstallHelp";
import { PlayersLink } from "@/ui/home/PlayersLink";
import { Music } from "@/ui/motion/sound";
import { SoundToggle } from "@/ui/motion/SoundToggle";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.home} data-opening>
      <Music name="accueil" />
      <h1 className={styles.logo} aria-label="Jeux de soirée"><Logo /></h1>
      <Doors />
      <footer className={styles.footer}>
        <PlayersLink />
        <div className={styles.extras}><InstallHelp /><SoundToggle /></div>
      </footer>
    </main>
  );
}
