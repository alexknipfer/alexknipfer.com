import { Component, type ReactNode } from "react";

interface Props {
	fallback: ReactNode;
	children: ReactNode;
}

interface State {
	failed: boolean;
}

/**
 * Keeps a rejected loader promise inside the section that owns it, so a failing
 * widget degrades in place instead of taking the route down with it. Pair it
 * with `<Await>`, which supplies the pending state.
 */
export class ErrorBoundary extends Component<Props, State> {
	state: State = { failed: false };

	static getDerivedStateFromError(): State {
		return { failed: true };
	}

	render() {
		return this.state.failed ? this.props.fallback : this.props.children;
	}
}
