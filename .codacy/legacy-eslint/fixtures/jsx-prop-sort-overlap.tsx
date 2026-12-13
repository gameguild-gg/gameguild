function Panel(props: { kind: string; size: string; label: string }) {
  return <button type="button">{props.label}</button>
}

// The pinned engine's sort-jsx-props autofix moves a prop's trailing comment.
// With two props on one line the inserted comment lands inside the replacement
// range of the next prop: overlapping fixes in a single report.
export const view = (
  <Panel
    kind="primary"
    size="large" label="Save" // Kept next to the prop it describes
  />
);
