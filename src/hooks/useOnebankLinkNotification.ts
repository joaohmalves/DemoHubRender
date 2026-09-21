import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL as string;

export interface LinkNotification {
  url: string;
  receivedAt: number;
}

// Mesma validação feita no backend (onebank/linkNotifications.ts): só
// aceitamos http/https antes de deixar a URL virar um <a href> na tela.
function isSafeHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;

  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// Reaproveita o stream SSE que já existe para a vertical OneBank
// (GET /api/onebank/cognigy/stream, usado hoje para os eventos de
// navegação de tela). Um sistema externo dispara POST
// /api/onebank/notifications/link, o backend valida e transmite pelo mesmo
// canal, e este hook fica escutando enquanto a página estiver aberta.
export function useOnebankLinkNotification(enabled: boolean = true) {
  const [notification, setNotification] = useState<LinkNotification | null>(null);

  useEffect(() => {
    // Só abre a conexão SSE quando o hook estiver habilitado (ex.: apenas na
    // página da vertical OneBank), evitando streams abertos sem necessidade
    // nas demais páginas.
    if (!enabled) return;

    const source = new EventSource(`${API_URL}/api/onebank/cognigy/stream`);

    source.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);

        if (parsed?.type === 'NEW_LINK_NOTIFICATION' && isSafeHttpUrl(parsed.payload?.url)) {
          setNotification({ url: parsed.payload.url, receivedAt: Date.now() });
        }
      } catch (err) {
        console.error('[useOnebankLinkNotification] evento inválido recebido do SSE', err);
      }
    };

    source.onerror = (err) => {
      // O EventSource já reconecta sozinho (comportamento nativo do
      // browser, com o "retry" enviado pelo backend); só logamos aqui.
      console.warn('[useOnebankLinkNotification] conexão SSE com erro', err);
    };

    return () => {
      source.close();
    };
  }, [enabled]);

  const dismiss = () => setNotification(null);

  return { notification, dismiss };
}