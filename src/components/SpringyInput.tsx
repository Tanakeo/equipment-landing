import { useId, useLayoutEffect, useRef } from "react";
import type {
  InputHTMLAttributes,
  TextareaHTMLAttributes,
  ReactNode,
  Ref,
} from "react";
import { useReducedMotion } from "../motion/useReducedMotion";
import { mountSpringyInput } from "./springyInputMotion";

type Props = { label: ReactNode } & (
  | ({ multiline?: false } & InputHTMLAttributes<HTMLInputElement>)
  | ({ multiline: true } & TextareaHTMLAttributes<HTMLTextAreaElement>)
);

export default function SpringyInput(props: Props) {
  const generatedId = useId();
  const id = props.id || generatedId;
  const root = useRef<HTMLDivElement>(null);
  const control = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const controller = useRef<ReturnType<typeof mountSpringyInput> | null>(null);
  const reduced = useReducedMotion();
  const { label, multiline, ...attributes } = props;
  const className = `springy-native ${props.className || ""}`;

  useLayoutEffect(() => {
    if (reduced) return;
    const instance = mountSpringyInput(root.current!, control.current!);
    controller.current = instance;
    return () => {
      controller.current = null;
      instance.dispose();
    };
  }, [reduced, multiline]);
  useLayoutEffect(() => {
    controller.current?.sync(false);
  }, [props.value, props.defaultValue]);

  return (
    <div
      ref={root}
      className={`springy-field${multiline ? " springy-field--multiline" : ""}`}
    >
      <label className="springy-label" htmlFor={id}>
        {label}
      </label>
      {multiline ? (
        <textarea
          {...(attributes as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          id={id}
          ref={control as Ref<HTMLTextAreaElement>}
          className={className}
        />
      ) : (
        <input
          {...(attributes as InputHTMLAttributes<HTMLInputElement>)}
          id={id}
          ref={control as Ref<HTMLInputElement>}
          className={className}
        />
      )}
      <div className="springy-viewport" aria-hidden="true">
        <div className="springy-measure" />
        <div className="springy-letters" />
        <span className="springy-caret" />
      </div>
    </div>
  );
}
