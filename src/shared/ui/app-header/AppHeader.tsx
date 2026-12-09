import { IconButton, IconButtonPlaceholder } from "@/shared/ui/icon-button/IconButton";
import { Logo } from "@/shared/ui/logo/Logo";
import styles from "./app-header.module.css";

type AppHeaderProps = {
  /** Shows the back button when provided. */
  onBack?: () => void;
  backLabel?: string;
  onRestart: () => void;
};

/** Top bar used on every screen: back button, logo and restart button. */
export function AppHeader({ onBack, backLabel = "Go back", onRestart }: AppHeaderProps) {
  return (
    <header className={styles.header}>
      {onBack ? (
        <IconButton icon="arrow-left" label={backLabel} onClick={onBack} />
      ) : (
        <IconButtonPlaceholder />
      )}
      <Logo />
      <IconButton icon="refresh" label="Start over" onClick={onRestart} />
    </header>
  );
}
