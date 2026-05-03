import { useEffect } from "react";
import { useUiStore } from "@/state/ui-store.js";
import { cn } from "@/shared/lib/cn.js";
import { Button } from "./controls.jsx";
import { Card } from "./display.jsx";

export function Alert({ title, description, tone = "info" }) {
  return (
    <div className={cn("ui-alert", `ui-alert--${tone}`)}>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}

export function Skeleton({ className }) {
  return <span className={cn("ui-skeleton", className)} aria-hidden="true" />;
}

export function Modal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  onConfirm,
  onClose
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="ui-overlay">
      <Card className="overlay-card">
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="inline-actions">
          <Button variant="secondary" onClick={onClose} type="button">
            Close
          </Button>
          <Button onClick={onConfirm} type="button">
            {confirmLabel}
          </Button>
        </div>
      </Card>
    </div>
  );
}

export function Drawer({ open, title, children, onClose }) {
  if (!open) {
    return null;
  }

  return (
    <div className="ui-drawer">
      <Card className="drawer-panel">
        <div className="drawer-header">
          <h3>{title}</h3>
          <Button onClick={onClose} type="button" variant="ghost">
            Close
          </Button>
        </div>
        {children}
      </Card>
    </div>
  );
}

export function Tooltip({ label, children }) {
  return (
    <span className="ui-tooltip">
      {children}
      <span className="ui-tooltip__label">{label}</span>
    </span>
  );
}

export function Stepper({ steps, currentStep }) {
  return (
    <div className="stepper">
      {steps.map((step, index) => {
        const state =
          index < currentStep ? "done" : index === currentStep ? "active" : "todo";

        return (
          <div className={cn("stepper__item", `is-${state}`)} key={step}>
            <span className="stepper__index">{index + 1}</span>
            <span>{step}</span>
          </div>
        );
      })}
    </div>
  );
}

export function ToastViewport() {
  const toasts = useUiStore((state) => state.toasts);
  const dismissToast = useUiStore((state) => state.dismissToast);

  useEffect(() => {
    if (!toasts.length) {
      return undefined;
    }

    const timers = toasts.map((toast) =>
      window.setTimeout(() => dismissToast(toast.id), 3500)
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [dismissToast, toasts]);

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div className={cn("toast", `toast--${toast.tone}`)} key={toast.id}>
          <strong>{toast.title}</strong>
          <p>{toast.description}</p>
        </div>
      ))}
    </div>
  );
}
