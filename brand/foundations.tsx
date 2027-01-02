import { icons, type IconName } from "@holon-sh/design";
import { Card, Icon, Mark } from "@holon-sh/design/react";
import { Specimen } from "./specimen";

const palette = [
  ["Black", "#0f0f0f", "--holon-black"],
  ["Dark grey", "#51504e", "--holon-dark-grey"],
  ["Grey", "#b5b5b5", "--holon-grey"],
  ["Mid grey", "#c9c9c9", "--holon-mid-grey"],
  ["Light grey", "#e4e4e4", "--holon-light-grey"],
  ["Off-white", "#f3f3f1", "--holon-off-white"],
  ["Blue", "#014aff", "--holon-blue"],
] as const;

const roles = {
  Grounds: ["paper", "surface", "raised", "field"],
  Text: ["ink", "prose", "muted", "faint"],
  Controls: ["fill", "track", "knob", "line"],
  Signals: ["accent", "ready", "attention", "error"],
};

const scale = [
  ["display", "Humans and agents"],
  ["title", "Software for humans and agents"],
  ["heading", "Software for humans and agents"],
  ["reading", "We are in the early days of that internet."],
  ["body", "Compact typed stubs match or beat raw JSON on cost."],
  ["control", "Connect application"],
  ["detail", "Connected to this environment"],
  ["small", "December 11, 2026"],
] as const;

export function Foundations() {
  return (
    <>
      <div className="palette">
        {palette.map(([name, hex, token]) => (
          <div className="palette-color" key={token}>
            <div
              className="palette-swatch"
              style={{ background: `var(${token})` }}
            />
            <strong>{name}</strong>
            <code>{hex}</code>
          </div>
        ))}
      </div>
      <div className="specimen-grid">
        {Object.entries(roles).map(([group, names]) => (
          <Specimen title={group} key={group}>
            <ul className="role-list">
              {names.map((name) => (
                <li key={name}>
                  <span
                    className="role-swatch"
                    style={{ background: `var(--${name})` }}
                  />
                  <code>--{name}</code>
                </li>
              ))}
            </ul>
          </Specimen>
        ))}
        <Specimen title="Libre Caslon Text" className="type-specimen">
          <p className="type-voice">
            Software for humans <em>and</em> agents.
          </p>
          <p className="type-alphabet">
            Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww
            Xx Yy Zz
          </p>
        </Specimen>
        <Specimen title="Roboto Mono" className="type-specimen mono">
          <p className="type-voice">Connect application</p>
          <p className="type-alphabet">
            Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww
            Xx Yy Zz 0123456789
          </p>
        </Specimen>
        <Specimen title="Type scale" className="wide">
          <dl className="type-scale">
            {scale.map(([name, sample]) => (
              <div key={name}>
                <dt>
                  <code>--type-{name}</code>
                </dt>
                <dd style={{ font: `var(--type-${name})` }}>{sample}</dd>
              </div>
            ))}
          </dl>
        </Specimen>
        <Specimen title="Logotype">
          <div className="mark-stage logotype">
            <Mark name="Holon Labs" />
          </div>
        </Specimen>
        <Specimen title="Logomark">
          <div className="mark-stage logomark">
            <Mark name="logomark" />
          </div>
        </Specimen>
        <div className="materials wide">
          <Card>
            <strong>Surface</strong>
            <p>Groups content. It sits in the page.</p>
          </Card>
          <Card variant="raised">
            <strong>Raised</strong>
            <p>Glass. For the one thing that matters most.</p>
          </Card>
          <Card variant="outline">
            <strong>Outline</strong>
            <p>A boundary, with nothing behind it.</p>
          </Card>
        </div>
        <Specimen title="Icons" className="wide">
          <ul className="icon-list">
            {Object.keys(icons).map((name) => (
              <li key={name}>
                <Icon name={name as IconName} />
                <code>{name}</code>
              </li>
            ))}
          </ul>
        </Specimen>
      </div>
    </>
  );
}
