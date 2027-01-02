import type { ReactNode } from "react";
import { Avatar, Button, Icon } from "@holon-sh/design/react";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuTrigger,
} from "@ui-sdk/react/menu";

export function ProfileMenu({ children }: { children?: ReactNode }) {
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            variant="secondary"
            size="compact"
            className="holon-profile-button"
          />
        }
        aria-label="Alex Morgan. Profile menu"
      >
        <Avatar />
        <span className="holon-profile-label">Alex Morgan</span>
      </MenuTrigger>
      <MenuContent align="end" aria-label="Alex Morgan">
        {children}
        <MenuItem>
          <MenuItemIcon>
            <Icon name="logout" />
          </MenuItemIcon>
          Sign out
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
