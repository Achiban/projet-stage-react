import React from 'react';
import '../styles/error-boundary.css';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Une erreur inconnue est survenue.',
    };
  }

  override componentDidCatch(error: Error): void {
    console.error('Erreur React detectee:', error);
  }

  override render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-boundary__card">
            <p className="error-boundary__eyebrow">Erreur d&apos;affichage</p>
            <h1>L&apos;application n&apos;a pas pu s&apos;afficher correctement.</h1>
            <p>{this.state.errorMessage}</p>
            <p>
              Verifiez que le backend Spring Boot est demarre, puis rechargez la page.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
