import {
  Fragment,
  useEffect,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type MouseEvent,
} from "react";
import { Dialog as DialogRoot, DialogContent } from "@ui-sdk/react/dialog";
import {
  createPopoverController,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@ui-sdk/react/popover";
import {
  createResizableController,
  Resizable,
  ResizableHandle,
  ResizablePanel,
} from "@ui-sdk/react/resizable";
import { AppShell, Dialog, DialogFrame, IconButton } from "./react.js";

const sessionLayouts = (() => {
  try {
    return { storage: sessionStorage };
  } catch {
    return {};
  }
})();

const narrow = "(max-width: 760px)";
const watchNarrow = (change: () => void) => {
  const query = matchMedia(narrow);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};

function Report({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  useEffect(() => onChange(value), [value, onChange]);
  return null;
}

export function ResizableAppShell({
  preferenceKey,
  identity,
  navigation,
  sidebar,
  actions,
  notice,
  contentKey,
  children,
  className = "",
}: ComponentProps<typeof AppShell> & { preferenceKey: string }) {
  const phone = useSyncExternalStore(
    watchNarrow,
    () => matchMedia(narrow).matches,
    () => false,
  );
  const [layout] = useState(createResizableController);
  const [navigationPanel] = useState(() => createPopoverController());
  const [collapsed, setCollapsed] = useState(false);
  const panel = `${preferenceKey}-sidebar`;
  const toggle = phone ? (
    <PopoverTrigger
      controller={navigationPanel}
      render={
        <IconButton
          className="holon-sidebar-toggle"
          variant="ghost"
          size="compact"
          icon="menu"
          label="Show sidebar"
        />
      }
    />
  ) : (
    <IconButton
      className="holon-sidebar-toggle"
      variant="ghost"
      size="compact"
      icon={collapsed ? "menu" : "arrow"}
      label={collapsed ? "Show sidebar" : "Hide sidebar"}
      aria-controls={panel}
      aria-expanded={!collapsed}
      onClick={() =>
        collapsed ? layout.expand(panel) : layout.collapse(panel)
      }
    />
  );
  const content = <Fragment key={contentKey}>{children}</Fragment>;
  return (
    <div className={`holon-app-shell holon-resizable-shell ${className}`}>
      <header className="holon-app-header">
        <div className="holon-app-identity">
          {sidebar && toggle}
          {identity}
          {navigation}
        </div>
        {actions}
      </header>
      {notice}
      {!sidebar ? (
        <main className="holon-app-main">{content}</main>
      ) : phone ? (
        <main className="holon-app-main with-sidebar">
          <div className="holon-app-content">{content}</div>
        </main>
      ) : (
        <Resizable
          render={<main />}
          className="holon-app-main with-sidebar"
          controller={layout}
          autoSaveId={preferenceKey}
          {...sessionLayouts}
        >
          <ResizablePanel
            id={panel}
            render={<aside />}
            className="holon-app-sidebar"
            defaultSize="208px"
            minSize="152px"
            maxSize="360px"
            collapsible
          >
            {(state) => (
              <>
                <Report value={state.collapsed} onChange={setCollapsed} />
                <div className="holon-sidebar-panel">{sidebar}</div>
              </>
            )}
          </ResizablePanel>
          <ResizableHandle
            className="holon-panel-divider"
            aria-label="Navigation width"
          />
          <ResizablePanel
            id={`${preferenceKey}-content`}
            className="holon-app-content"
          >
            {content}
          </ResizablePanel>
        </Resizable>
      )}
      {sidebar && phone && (
        <Popover controller={navigationPanel}>
          <PopoverContent
            className="holon-sidebar-popover"
            aria-label="Navigation"
            align="start"
            sideOffset={6}
            alignOffset={6}
            collisionPadding={8}
            onClick={(event: MouseEvent<HTMLElement>) => {
              if (
                event.target instanceof Element &&
                event.target.closest("a, [data-sidebar-dismiss]")
              )
                navigationPanel.close();
            }}
          >
            {sidebar}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

export function ResizableSheet({
  preferenceKey,
  resizeLabel = "Panel width",
  title,
  label,
  onClose,
  dismissible = true,
  actions,
  className = "",
  children,
}: Omit<ComponentProps<typeof Dialog>, "size"> & {
  preferenceKey: string;
  resizeLabel?: string;
}) {
  return (
    <DialogRoot
      open
      dismissible={dismissible}
      onOpenChange={(open) => open || onClose()}
    >
      <DialogContent className="holon-sheet-layer">
        <Resizable autoSaveId={preferenceKey} {...sessionLayouts}>
          <ResizablePanel
            id={`${preferenceKey}-gap`}
            className="holon-sheet-gap"
            minSize="64px"
            onClick={() => dismissible && onClose()}
          />
          <ResizableHandle
            className="holon-panel-divider"
            aria-label={resizeLabel}
          />
          <ResizablePanel
            id={`${preferenceKey}-panel`}
            className={`holon-dialog holon-sheet ${className}`}
            defaultSize="960px"
            minSize="480px"
            maxSize="1280px"
          >
            <DialogFrame
              title={title}
              label={label}
              dismissible={dismissible}
              actions={actions}
            >
              {children}
            </DialogFrame>
          </ResizablePanel>
        </Resizable>
      </DialogContent>
    </DialogRoot>
  );
}
