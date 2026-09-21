import { Button } from '../common/Button';
import styles from './LinkNotificationCard.module.css';

interface LinkNotificationCardProps {
  url: string;
  onDismiss: () => void;
}

// Notificação exibida quando um sistema externo envia um link via
// POST /api/onebank/notifications/link (ver backend/src/routes/onebank.routes.ts).
// Usado apenas na página da vertical Financeiro (banking-support) — ver AgentPage.tsx.
export function LinkNotificationCard({ url, onDismiss }: LinkNotificationCardProps) {
  return (
    <div className={styles.card} role="status">
      <button
        type="button"
        className={styles.closeButton}
        onClick={onDismiss}
        aria-label="Fechar notificação"
      >
        ✕
      </button>

      <span className={styles.eyebrow}>Nova notificação</span>
      <h3 className={styles.title}>Você recebeu um novo link</h3>
      <p className={styles.description}>
        Um sistema externo enviou um link para esta conversa. Clique abaixo para acessá-lo.
      </p>

      <a href={url} target="_blank" rel="noopener noreferrer" className={styles.linkPreview}>
        {url}
      </a>

      <div className={styles.actions}>
        <Button
          variant="primary"
          onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}
        >
          Acessar link
        </Button>
      </div>
    </div>
  );
}