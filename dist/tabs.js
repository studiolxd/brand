'use client';
import './tabs.css';
import { jsx as e } from "react/jsx-runtime";
import { Tabs as t } from "@base-ui/react/tabs";
//#region src/stories/atoms/Tabs/Tabs.tsx
function n({ orientation: n = "horizontal", className: r, children: i, onValueChange: a, ...o }) {
	return /* @__PURE__ */ e(t.Root, {
		className: ["tabs", r].filter(Boolean).join(" "),
		orientation: n,
		onValueChange: a ? (e) => a(e) : void 0,
		...o,
		children: i
	});
}
function r(e) {
	let t = e.target;
	t instanceof HTMLElement && t.classList.contains("tabs__trigger") && requestAnimationFrame(() => t.scrollIntoView({
		block: "nearest",
		inline: "nearest"
	}));
}
function i({ variant: n = "underline", size: i = "md", className: a, children: o, ...s }) {
	return /* @__PURE__ */ e("div", {
		className: "tabs__scroller",
		onFocus: r,
		children: /* @__PURE__ */ e(t.List, {
			activateOnFocus: !0,
			className: [
				"tabs__list",
				n === "pill" && "tabs__list--pill",
				i === "lg" && "tabs__list--lg",
				a
			].filter(Boolean).join(" "),
			...s,
			children: o
		})
	});
}
function a({ value: n, disabled: r, className: i, children: a }) {
	return /* @__PURE__ */ e(t.Tab, {
		value: n,
		disabled: r,
		className: ["tabs__trigger", i].filter(Boolean).join(" "),
		children: a
	});
}
function o({ value: n, className: r, children: i }) {
	return /* @__PURE__ */ e(t.Panel, {
		value: n,
		className: ["tabs__content", r].filter(Boolean).join(" "),
		children: i
	});
}
//#endregion
export { n as Tabs, o as TabsContent, i as TabsList, a as TabsTrigger };
