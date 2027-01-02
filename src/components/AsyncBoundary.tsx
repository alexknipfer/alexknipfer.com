import { Component, type ReactNode, Suspense } from "react";

interface ErrorBoundaryProps {
	fallback: ReactNode;
	children: ReactNode;
}

interface ErrorBoundaryState {
	failed: boolean;
}

/**
 * Catches render errors thrown by `useSuspenseQuery` so one failing section
 * degrades in place instead of taking the whole route down with it.
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
	state: ErrorBoundaryState = { failed: false };

	static getDerivedStateFromError(): ErrorBoundaryState {
		return { failed: true };
	}

	render() {
		return this.state.failed ? this.props.fallback : this.props.children;
	}
}

/**
 * The suspense + error boundary pair for a query-backed section: `fallback`
 * renders while the query resolves, `errorFallback` once it rejects.
 */
export function AsyncBoundary({
	fallback,
	errorFallback,
	children,
}: {
	fallback: ReactNode;
	errorFallback: ReactNode;
	children: ReactNode;
}) {
	return (
		<ErrorBoundary fallback={errorFallback}>
			<Suspense fallback={fallback}>{children}</Suspense>
		</ErrorBoundary>
	);
}
