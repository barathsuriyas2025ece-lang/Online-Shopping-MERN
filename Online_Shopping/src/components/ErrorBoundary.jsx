import { Component } from 'react';

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error('Application error:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <main role="alert">
                    <h1>Something went wrong</h1>
                    <p>Refresh the page or return to the shop.</p>
                    <button type="button" onClick={() => window.location.assign('/shop')}>Return to shop</button>
                </main>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
