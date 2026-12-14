import { Component, StrictMode } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { OrderManagementPanel } from './features/orders/components/OrderManagementPanel';

interface PanelErrorBoundaryProps {
  children: ReactNode;
}

interface PanelErrorBoundaryState {
  hasError: boolean;
}

/**
 * Frontera de error de la aplicación: si el panel lanza una excepción durante
 * el render, la interfaz muestra un mensaje accesible en lugar de dejar la
 * pantalla en blanco.
 */
class PanelErrorBoundary extends Component<PanelErrorBoundaryProps, PanelErrorBoundaryState> {
  state: PanelErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): PanelErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Fallo al renderizar el panel de órdenes', error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div role="alert">
          <p>No fue posible mostrar el panel de órdenes. Recarga la página para intentarlo de nuevo.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('No se encontró el elemento raíz para montar la aplicación.');
}

createRoot(rootElement).render(
  <StrictMode>
    <PanelErrorBoundary>
      <OrderManagementPanel pageSize={10} />
    </PanelErrorBoundary>
  </StrictMode>,
);