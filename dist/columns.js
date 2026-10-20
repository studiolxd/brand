import './columns.css';
import { Children as e, Fragment as t, isValidElement as n } from "react";
import { jsx as r } from "react/jsx-runtime";
//#region src/stories/atoms/Columns/Columns.tsx
function i({ columns: i = 2, ratio: a = "1:1", align: o = "start", gap: s = "md", intermediate: c = !0, stackOrder: l = "normal", mobileHidden: u, children: d, className: f, ...p }) {
	let m = [
		"columns",
		`columns--${i}`,
		i === 2 && a !== "1:1" ? `columns--ratio-${a.replace(":", "-")}` : "",
		o === "start" ? "" : `columns--align-${o}`,
		s === "md" ? "" : `columns--gap-${s}`,
		c ? "" : "columns--no-intermediate",
		l === "reverse" ? "columns--reverse" : "",
		f
	].filter(Boolean).join(" "), h = n(d) && d.type === t ? d.props.children : d, g = e.toArray(h);
	return /* @__PURE__ */ r("div", {
		className: m,
		...p,
		children: g.map((e, t) => /* @__PURE__ */ r("div", {
			className: u?.includes(t) ? "columns__col columns__col--mobile-hidden" : "columns__col",
			children: e
		}, t))
	});
}
//#endregion
export { i as Columns };
