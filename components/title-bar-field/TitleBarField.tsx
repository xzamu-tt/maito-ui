// SPDX-License-Identifier: MIT
// Generated from the Maito source. To change it, read CONTRIBUTING.md

"use client";

import { useId, useState } from "react";
import type { CSSProperties } from "react";
import "./TitleBarField.css";
import "../../tokens.css";

const s = {
  root: "maito-title-bar-field",
  bar: "maito-title-bar-field-bar",
  label: "maito-title-bar-field-label",
  text: "maito-title-bar-field-text",
  box: "maito-title-bar-field-box",
  input: "maito-title-bar-field-input",
};

export type TitleBarFieldSize = "md" | "lg";
export type TitleBarFieldWidth = "sm" | "md" | "full";

export type TitleBarFieldProps = {
  label?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  size?: TitleBarFieldSize;
  width?: TitleBarFieldWidth;
  type?: "text" | "email" | "search" | "tel" | "url";
  name?: string;
  id?: string;
  autoComplete?: string;
  className?: string;
  style?: CSSProperties;
};

export function TitleBarField({
  label = "Mix name",
  value: controlled,
  defaultValue = "",
  onChange,
  size = "md",
  width = "md",
  type = "text",
  name,
  id,
  autoComplete = "off",
  className,
  style,
}: TitleBarFieldProps) {
  const auto = useId();
  const inputId = id ?? `${auto}-input`;

  const [own, setOwn] = useState(defaultValue);
  const value = controlled ?? own;
  const [focused, setFocused] = useState(false);

  // rest: label inside the box. open: title bar up. tab: bar folded, label stays above.
  const phase = focused ? "open" : value ? "tab" : "rest";

  return (
    <div
      className={[s.root, className].filter(Boolean).join(" ")}
      style={style}
      data-phase={phase}
      data-size={size}
      data-width={width}
    >
      <span className={s.bar} aria-hidden="true" />
      <label htmlFor={inputId} className={s.label}>
        <span className={s.text}>{label}</span>
      </label>
      <div className={s.box}>
        <input
          id={inputId}
          className={s.input}
          type={type}
          name={name}
          value={value}
          autoComplete={autoComplete}
          spellCheck={false}
          onChange={(e) => {
            if (controlled === undefined) setOwn(e.target.value);
            onChange?.(e.target.value);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </div>
    </div>
  );
}

export default TitleBarField;
