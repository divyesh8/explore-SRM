import { Component, type ReactNode } from 'react';

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(window.WebGL2RenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

interface State {
  error: Error | null;
}

export class WebGLErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error || !isWebGLAvailable()) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0b1220] p-6 text-slate-100">
          <div className="max-w-md rounded-2xl border border-rose-400/30 bg-slate-950 p-6 shadow-2xl">
            <div className="text-xs font-bold tracking-widest text-amber-400 uppercase">SRM LIFE — 3D Engine</div>
            <h1 className="mt-2 text-xl font-bold text-white">WebGL Rendering Required</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {this.state.error
                ? `A 3D rendering error occurred: ${this.state.error.message}`
                : 'Your browser or device currently has WebGL hardware acceleration disabled. Please enable hardware acceleration in your browser settings to explore the 3D campus.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
