import {
  createElement,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type JSX,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  Dialog as DialogRoot,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@ui-sdk/react/dialog";
import { useShortcut } from "@ui-sdk/react/shortcuts";
import { createComponents } from "./components.js";
import {
  icons,
  readAppearance,
  resolvedAppearance,
  saveAppearance,
  toggleAppearance,
  watchAppearance,
  type IconName,
} from "./index.js";
import { marks, type MarkName } from "./marks.js";
import type { Table } from "./props.js";
export { shortcutLabel } from "./components.js";

type With<Tag extends keyof JSX.IntrinsicElements, P> = Omit<
  ComponentPropsWithRef<Tag>,
  keyof P
> &
  P;

export function Icon({ name, ...props }: With<"svg", { name: IconName }>) {
  return (
    <svg
      className="holon-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  );
}
export function Mark({
  name,
  className = "",
  ...props
}: With<"svg", { name: MarkName }>) {
  const { viewBox, path } = marks[name];
  return (
    <svg
      viewBox={viewBox}
      fillRule="evenodd"
      aria-hidden
      {...props}
      className={`holon-mark ${className}`}
    >
      <path d={path} />
    </svg>
  );
}
/** The light and dark switch */
export function AppearanceToggle({
  className = "",
  ...props
}: ComponentPropsWithRef<"button">) {
  const [dark, setDark] = useState(() => resolvedAppearance() === "dark");
  useEffect(() => watchAppearance((scheme) => setDark(scheme === "dark")), []);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      {...props}
      className={`holon-appearance ${className}`}
      onClick={toggleAppearance}
    />
  );
}

type T = Table<ReactNode>;
type Props<K extends keyof T> = T[K] extends [infer Tag, infer P]
  ? Tag extends keyof JSX.IntrinsicElements
    ? With<Tag, P>
    : P
  : never;
type Components = { [K in keyof T]: (props: Props<K>) => ReactElement };
const { SearchField: PlainSearchField, ...components }: Components =
  createComponents<ReactNode, ReactElement>(createElement, {
    Icon,
    Mark,
    AppearanceToggle,
  });
export const {
  Button,
  IconButton,
  Wordmark,
  Bar,
  Spinner,
  PageHeader,
  PageHeading,
  Field,
  FormFields,
  Card,
  PanelHeader,
  DataList,
  DataRow,
  Metric,
  EmptyState,
  Disclosure,
  SettingRow,
  Status,
  Notice,
  CardGrid,
  ChoiceCard,
  Avatar,
  SidebarNavigation,
  AppShell,
  CodeBlock,
  Input,
  Textarea,
  Select,
} = components;

/** Light, dark or the device's choice */
export function AppearancePicker({
  legend = "Color theme",
  className = "",
  ...props
}: With<"fieldset", { legend?: string }>) {
  const [mode, setMode] = useState(readAppearance);
  useEffect(() => watchAppearance(() => setMode(readAppearance())), []);
  const name = useId();
  return (
    <fieldset {...props} className={`holon-appearance-options ${className}`}>
      <legend className="holon-sr-only">{legend}</legend>
      {(["light", "dark", "system"] as const).map((value) => (
        <label key={value}>
          <input
            type="radio"
            name={name}
            value={value}
            checked={mode === value}
            onChange={() => saveAppearance(value)}
          />
          <span>{value[0]!.toUpperCase() + value.slice(1)}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function SearchField({ shortcut, ref, ...props }: Props<"SearchField">) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);
  useShortcut(shortcut ? `mod+${shortcut}` : null, () => {
    input.current?.focus();
    input.current?.select();
  });
  return <PlainSearchField {...props} shortcut={shortcut} ref={input} />;
}

type DialogFrameProps = {
  title: ReactNode;
  label?: ReactNode;
  dismissible?: boolean;
  actions?: ReactNode;
  children?: ReactNode;
};

export function Dialog({
  title,
  label,
  onClose,
  dismissible = true,
  size,
  actions,
  className = "",
  children,
  ...props
}: With<"div", DialogFrameProps & { onClose: () => void; size?: "large" }>) {
  return (
    <DialogRoot
      open
      dismissible={dismissible}
      onOpenChange={(open) => open || onClose()}
    >
      <DialogContent
        {...props}
        className={`holon-dialog ${size ?? ""} ${className}`}
      >
        <DialogFrame
          title={title}
          label={label}
          dismissible={dismissible}
          actions={actions}
        >
          {children}
        </DialogFrame>
      </DialogContent>
    </DialogRoot>
  );
}

/** @internal What a dialog and a sheet hold */
export function DialogFrame({
  title,
  label,
  dismissible = true,
  actions,
  children,
}: DialogFrameProps) {
  return (
    <>
      <div className="holon-dialog-heading">
        <div>
          {label && <p className="holon-dialog-label">{label}</p>}
          <DialogTitle>{title}</DialogTitle>
        </div>
        <DialogClose
          disabled={!dismissible}
          render={
            <IconButton icon="close" label="Close dialog" variant="secondary" />
          }
        />
      </div>
      <div className="holon-dialog-body">{children}</div>
      {actions && <div className="holon-dialog-actions">{actions}</div>}
    </>
  );
}
