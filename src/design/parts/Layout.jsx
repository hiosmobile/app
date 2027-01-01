// Arranging things in rows, columns and joined lists
import { Children, cloneElement } from "react";

export const Row = ({ children, className = "" }) => {
  return <div className={`row ${className}`}>{children}</div>;
};

export const Col = ({ children, size, md, className = "" }) => {
  // If size is "auto", use col-auto. If no size is provided, just use "col".
  const colClass = size === "auto" ? "col-auto" : size ? `col-${size}` : "col";
  const mdClass = md === "auto" ? "col-md-auto" : md ? `col-md-${md}` : "";

  return (
    <div className={`${colClass} ${mdClass} ${className}`}>{children}</div>
  );
};

/**
 * JoinedList - gives each child the right joinTop / joinMiddle / joinBottom class
 */
export const JoinedList = ({ children }) => {
  const items = Children.toArray(children);
  return items.map((child, index) => {
    const join =
      items.length === 1
        ? "full"
        : index === 0
        ? "joinTop"
        : index === items.length - 1
        ? "joinBottom"
        : "joinMiddle";

    return cloneElement(child, {
      className: `${child.props.className || ""} ${join} m-0`.trim(),
    });
  });
};
