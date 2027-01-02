import { useState } from "react";
import {
  AppearancePicker,
  Avatar,
  Button,
  Card,
  DataList,
  DataRow,
  EmptyState,
  Icon,
  PageHeading,
  PanelHeader,
  SearchField,
  SettingRow,
  Status,
  Wordmark,
} from "@holon-sh/design/react";
import { ResizableAppShell } from "@holon-sh/design/panels";
import {
  Menu,
  MenuContent,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import {
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@ui-sdk/react/pagination";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@ui-sdk/react/tabs";
import { ProfileMenu } from "./profile-menu";

const patternTabs = ["Deployments", "Configuration", "Activity"] as const;

const activity = [
  {
    title: "website deployed",
    detail: "Build completed from main",
    kind: "Deploy",
    time: "2 min ago",
  },
  {
    title: "identity connected",
    detail: "Endpoint is ready",
    kind: "Connection",
    time: "18 min ago",
  },
  {
    title: "docs deployed",
    detail: "Build completed from main",
    kind: "Deploy",
    time: "1 hour ago",
  },
  {
    title: "worker failed",
    detail: "Build failed on step 3",
    kind: "Deploy",
    time: "3 hours ago",
  },
];
const activityKinds = { Deploy: "Deploys", Connection: "Connections" } as const;

function Activity() {
  const [kind, setKind] = useState<keyof typeof activityKinds | null>(null);
  const [query, setQuery] = useState("");
  const shown = activity.filter(
    (entry) =>
      (!kind || entry.kind === kind) &&
      entry.title.includes(query.trim().toLowerCase()),
  );
  const list = (
    <>
      <div className="holon-toolbar">
        <SearchField
          label="Search activity"
          placeholder="Search activity"
          density="compact"
          shortcut="k"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
        <div className="holon-toolbar-group">
          <Menu>
            <MenuTrigger render={<Button variant="secondary" size="compact" />}>
              {kind ? `Type: ${activityKinds[kind]}` : "Type"}
              <span aria-hidden="true"> ▾</span>
            </MenuTrigger>
            <MenuContent align="start" aria-label="Type">
              <MenuRadioGroup
                value={kind ?? ""}
                onValueChange={(value) =>
                  setKind((value || null) as typeof kind)
                }
              >
                {[["", "Any type"], ...Object.entries(activityKinds)].map(
                  ([value, label]) => (
                    <MenuRadioItem key={value} value={value} closeOnSelect>
                      {label}
                      <MenuItemIndicator>
                        <Icon name="check" />
                      </MenuItemIndicator>
                    </MenuRadioItem>
                  ),
                )}
              </MenuRadioGroup>
            </MenuContent>
          </Menu>
        </div>
      </div>
      <Card variant="outline">
        {shown.length ? (
          <DataList>
            {shown.map((entry) => (
              <DataRow
                key={entry.title}
                title={entry.title}
                description={entry.detail}
                meta={entry.time}
              />
            ))}
          </DataList>
        ) : (
          <EmptyState title="No matching activity." />
        )}
      </Card>
    </>
  );
  return (
    <Tabs className="holon-page-tabs" defaultValue="recent">
      <TabsList aria-label="Activity scope">
        <TabsTab value="recent">
          Recent <span className="client-tab-count">{shown.length}</span>
        </TabsTab>
        <TabsTab value="archived">
          Archived <span className="client-tab-count">0</span>
        </TabsTab>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="recent">{list}</TabsPanel>
      <TabsPanel value="archived">
        <EmptyState title="Nothing archived." />
      </TabsPanel>
    </Tabs>
  );
}

function Application() {
  const [tab, setTab] = useState<(typeof patternTabs)[number]>("Deployments");
  const [page, setPage] = useState(1);
  return (
    <div className="application-pattern">
      <ResizableAppShell
        preferenceKey="brand-application-sidebar"
        identity={
          <>
            <Wordmark size="compact" href="#overview" />
            <span className="app-environment">Development</span>
          </>
        }
        actions={<ProfileMenu />}
        sidebar={
          <nav
            className="holon-sidebar-navigation"
            aria-label="Example console navigation"
          >
            {patternTabs.map((name) => (
              <button
                key={name}
                type="button"
                data-sidebar-dismiss=""
                aria-current={tab === name ? "page" : undefined}
                onClick={() => setTab(name)}
              >
                {name}
              </button>
            ))}
          </nav>
        }
      >
        <PageHeading title={tab} />
        {tab === "Deployments" ? (
          <Card variant="raised">
            <PanelHeader
              title="Applications"
              description="Connected to this environment"
              actions={<Status tone="ready">All systems ready</Status>}
            />
            <DataList>
              {(page === 1
                ? ["website", "identity", "docs"]
                : ["analytics", "worker", "storage"]
              ).map((name) => (
                <DataRow
                  key={name}
                  leading={<Icon name="docs" />}
                  title={name}
                  description={`holon-sh/${name}`}
                  meta={<Status tone="ready">Ready</Status>}
                />
              ))}
            </DataList>
            <Pagination
              aria-label="Pages"
              page={page}
              onPageChange={setPage}
              pageCount={2}
            >
              <PaginationList>
                {({ items }) => (
                  <>
                    <PaginationItem>
                      <PaginationPrevious aria-label="Previous page">
                        ←
                      </PaginationPrevious>
                    </PaginationItem>
                    {items.map((item) => (
                      <PaginationItem key={item}>
                        {typeof item === "number" ? (
                          <PaginationLink page={item} />
                        ) : (
                          "…"
                        )}
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext aria-label="Next page">→</PaginationNext>
                    </PaginationItem>
                  </>
                )}
              </PaginationList>
            </Pagination>
          </Card>
        ) : tab === "Configuration" ? (
          <SettingRow
            id="pattern-appearance"
            title="Appearance"
            description="Choose how your workspace looks."
          >
            <AppearancePicker />
          </SettingRow>
        ) : (
          <Activity />
        )}
      </ResizableAppShell>
    </div>
  );
}
export function Patterns() {
  return (
    <>
      <Application />
      <div className="specimen-grid">
        <Card className="reading">
          <p>
            Software now has two users: humans <em>and</em> agents. Our mission
            is to build an agentic internet that is as human-first as it is
            AI-native.
          </p>
        </Card>
        <Card variant="raised">
          <PanelHeader
            title="Your workspace"
            actions={<Icon name="identity" />}
          />
          <DataList>
            <DataRow
              title="Alex Morgan"
              description="Workspace owner"
              leading={<Avatar />}
              meta="Owner"
            />
            <DataRow
              title="Sam Rivera"
              description="Connected just now"
              leading={<Avatar variant="organization" />}
              meta="Member"
            />
          </DataList>
        </Card>
      </div>
    </>
  );
}
