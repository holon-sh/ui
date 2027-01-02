import { useEffect, useRef, useState } from "react";
import { mountBar } from "@holon-sh/design/bar";
import {
  AppearancePicker,
  AppearanceToggle,
  Bar,
  Button,
  CardGrid,
  ChoiceCard,
  CodeBlock,
  DataList,
  DataRow,
  Dialog,
  Disclosure,
  EmptyState,
  Field,
  FormFields,
  Icon,
  IconButton,
  Input,
  Metric,
  Notice,
  PanelHeader,
  Select,
  Spinner,
  Status,
  Textarea,
} from "@holon-sh/design/react";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@ui-sdk/react/tabs";
import { ProfileMenu } from "./profile-menu";
import { Specimen } from "./specimen";

function BarExample() {
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const lifetime = new AbortController();
    mountBar(bar.current!, lifetime.signal);
    return () => lifetime.abort();
  }, []);
  return (
    <Bar
      ref={bar}
      href="#overview"
      label="Example site"
      items={[
        { label: "Colors", href: "#foundations" },
        { label: "Code", href: "#build" },
      ]}
    />
  );
}

function ConnectionForm() {
  const [saved, setSaved] = useState(false);
  return (
    <form
      className="connection-form"
      onSubmit={(event) => {
        event.preventDefault();
        setSaved(true);
      }}
      onChange={() => setSaved(false)}
    >
      <PanelHeader
        title="New application"
        description="Connect a tool to your workspace."
      />
      <FormFields>
        <Field label="Application name">
          <Input
            density="compact"
            name="name"
            defaultValue="website"
            required
          />
        </Field>
        <Field label="Environment">
          <Select
            density="compact"
            name="environment"
            defaultValue="development"
          >
            <option value="development">Development</option>
            <option value="production">Production</option>
          </Select>
        </Field>
        <Field label="Description" hint="A short note for your team.">
          <Textarea
            density="compact"
            name="description"
            rows={4}
            defaultValue="The Holon Labs website."
          />
        </Field>
      </FormFields>
      <div className="form-actions">
        <Button type="submit">{saved ? "Saved" : "Save application"}</Button>
        <span role="status">
          {saved ? "Saved in this preview." : "Example data"}
        </span>
      </div>
    </form>
  );
}
export function Components() {
  const [dialog, setDialog] = useState(false);
  const [choice, setChoice] = useState("development");
  const [notifications, setNotifications] = useState(true);
  const open = () => setDialog(true);
  return (
    <>
      <div className="specimen-grid">
        <Specimen title="Bar" className="wide bar-specimen">
          <BarExample />
          <AppearanceToggle />
        </Specimen>
        <Specimen title="Actions">
          <div className="control-row">
            <Button onClick={open}>
              Connect <Icon name="arrow" />
            </Button>
            <Button disabled aria-busy>
              <Spinner /> Connecting
            </Button>
            <Button variant="secondary" onClick={open}>
              View connection
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                location.hash = "build";
              }}
            >
              Read the guide
            </Button>
          </div>
          <div className="control-row">
            <Button size="compact" onClick={open}>
              Configure
            </Button>
            <Button size="compact" variant="secondary" onClick={open}>
              Details
            </Button>
            <IconButton
              icon="copy"
              label="View copy controls"
              variant="secondary"
              onClick={() => {
                location.hash = "build";
              }}
            />
            <Button disabled>Unavailable</Button>
          </div>
        </Specimen>
        <Specimen title="Menus and dialogs">
          <div className="control-row">
            <Menu>
              <MenuTrigger render={<Button />}>Deployment actions</MenuTrigger>
              <MenuContent align="start" aria-label="Deployment actions">
                <MenuItem onSelect={open}>
                  <MenuItemIcon>
                    <Icon name="identity" />
                  </MenuItemIcon>
                  Connection settings
                </MenuItem>
                <MenuItem render={<a href="#build" />}>
                  <MenuItemIcon>
                    <Icon name="docs" />
                  </MenuItemIcon>
                  Documentation
                </MenuItem>
                <MenuItem disabled>Unavailable action</MenuItem>
              </MenuContent>
            </Menu>
            <ProfileMenu>
              <MenuItem onSelect={open}>
                <MenuItemIcon>
                  <Icon name="identity" />
                </MenuItemIcon>
                Profile & security
              </MenuItem>
            </ProfileMenu>
            <Button variant="secondary" onClick={open}>
              Open dialog
            </Button>
          </div>
          <Disclosure summary="Keyboard shortcuts" meta="3 shortcuts">
            <p className="small-copy">
              ⌘K / ⌃K opens search. Arrow keys move through menus. Escape
              returns to the page.
            </p>
          </Disclosure>
        </Specimen>
        <Specimen title="Fields" className="tall">
          <ConnectionForm />
        </Specimen>
        <Specimen title="Status">
          <DataList>
            {(
              [
                ["website", "Ready", "ready"],
                ["identity", "Action needed", "attention"],
                ["worker", "Build failed", "error"],
                ["analytics", "Not connected", undefined],
              ] as const
            ).map(([name, label, tone]) => (
              <DataRow
                key={name}
                title={name}
                meta={<Status tone={tone}>{label}</Status>}
              />
            ))}
          </DataList>
        </Specimen>
        <Specimen title="Selection">
          <CardGrid>
            {["development", "production"].map((name) => (
              <ChoiceCard
                key={name}
                title={name === "development" ? "Development" : "Production"}
                description={
                  name === "development"
                    ? "A place to try things."
                    : "Ready for your users."
                }
                pressed={choice === name}
                onClick={() => setChoice(name)}
              />
            ))}
          </CardGrid>
          <AppearancePicker />
          <div className="control-row">
            <SegmentedControl aria-label="Period" defaultValue="week">
              <SegmentedControlIndicator />
              <SegmentedControlItem value="day">Day</SegmentedControlItem>
              <SegmentedControlItem value="week">Week</SegmentedControlItem>
              <SegmentedControlItem value="month">Month</SegmentedControlItem>
            </SegmentedControl>
            <label className="switch-label">
              <Switch
                checked={notifications}
                onCheckedChange={setNotifications}
              >
                <SwitchThumb />
              </Switch>
              Notifications
            </label>
          </div>
        </Specimen>
        <Specimen title="Tabs">
          <Tabs>
            <TabsList aria-label="Component examples">
              <TabsTab value="overview">Overview</TabsTab>
              <TabsTab value="details">Details</TabsTab>
              <TabsTab value="activity">Activity</TabsTab>
              <TabsIndicator />
            </TabsList>
            <TabsPanel value="overview">
              <p className="small-copy">
                Arrow keys, Home, and End keep you moving.
              </p>
            </TabsPanel>
            <TabsPanel value="details">
              <p className="small-copy">
                The knob follows its label. Motion respects your device
                preference.
              </p>
            </TabsPanel>
            <TabsPanel value="activity">
              <DataList>
                <DataRow title="Appearance updated" meta="Just now" />
                <DataRow title="Application connected" meta="2 min ago" />
              </DataList>
            </TabsPanel>
          </Tabs>
        </Specimen>
        <Specimen title="Metrics">
          <div className="metric-row">
            <Metric label="Deployments" value="128" detail="This month" />
            <Metric label="Build time" value="12.4s" detail="Median" />
          </div>
        </Specimen>
        <Specimen title="Notices">
          <Notice className="notice-example">
            <p>This deployment has a newer version. Reload to use it.</p>
          </Notice>
          <Notice className="notice-example">
            <Status tone="error">The last build failed.</Status>
          </Notice>
        </Specimen>
        <Specimen title="Empty states">
          <EmptyState
            title="Your first application starts here"
            description="Connect a repository to bring its tools into your workspace."
          >
            <Button size="compact" onClick={open}>
              Connect application
            </Button>
          </EmptyState>
        </Specimen>
      </div>
      {dialog && (
        <Dialog
          title="Connection settings"
          label="website · Development"
          onClose={() => setDialog(false)}
          actions={<Button onClick={() => setDialog(false)}>Done</Button>}
        >
          <Status tone="ready">Connected</Status>
          <p className="small-copy">
            Use this endpoint to connect your client.
          </p>
          <CodeBlock
            inline
            value="https://website.example.com/mcp"
            label="Copy endpoint"
          />
        </Dialog>
      )}
    </>
  );
}
