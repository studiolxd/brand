'use client';
import './steps.css';
import { Heading as e } from "./heading.js";
import { Paragraph as t } from "./paragraph.js";
import { StepMarker as n } from "./step-marker.js";
import { Children as r, createContext as i, useContext as a } from "react";
import { jsx as o, jsxs as s } from "react/jsx-runtime";
//#region src/stories/organisms/Steps/Steps.tsx
var c = i(null), l = 12;
function u(e) {
	return Math.min(e, l);
}
function d({ items: i, orientation: a = "vertical", tone: l, size: d = "md", connector: f = !0, titleLevel: p = 3, titleSize: m = 1, label: h, children: g, className: _, id: v }) {
	let y = [
		"steps",
		`steps--${a}`,
		`steps--${d}`,
		!f && "steps--without-connector",
		_
	].filter(Boolean).join(" "), b = l ?? "primary";
	return g === void 0 ? /* @__PURE__ */ o("ol", {
		id: v,
		className: y,
		"aria-label": h,
		"data-count": u((i ?? []).length),
		children: (i ?? []).map((r, i) => /* @__PURE__ */ s("li", {
			className: "steps__item",
			children: [/* @__PURE__ */ o("span", {
				className: "steps__marker",
				children: /* @__PURE__ */ o(n, {
					state: "neutral",
					tone: b,
					size: d,
					count: i + 1,
					icon: r.icon,
					className: "steps__number"
				})
			}), /* @__PURE__ */ s("div", {
				className: "steps__body",
				children: [/* @__PURE__ */ o(e, {
					level: p,
					size: m,
					className: "steps__title",
					children: r.title
				}), r.description && /* @__PURE__ */ o(t, {
					className: "steps__description",
					children: r.description
				})]
			})]
		}, r.id ?? i))
	}) : /* @__PURE__ */ o("ol", {
		id: v,
		className: y,
		"aria-label": h,
		"data-count": u(r.toArray(g).length),
		children: r.map(g, (e, t) => /* @__PURE__ */ o(c.Provider, {
			value: {
				index: t,
				tone: b,
				size: d,
				titleLevel: p,
				titleSize: m
			},
			children: e
		}))
	});
}
function f({ title: t, icon: r, children: i, className: l, ...u }) {
	let d = a(c);
	if (d === null) throw Error("`Step` solo funciona dentro de `Steps`: de ahí saca su número.");
	let { index: f, tone: p, size: m, titleLevel: h, titleSize: g } = d;
	return /* @__PURE__ */ s("li", {
		className: ["steps__item", l].filter(Boolean).join(" "),
		...u,
		children: [/* @__PURE__ */ o("span", {
			className: "steps__marker",
			children: /* @__PURE__ */ o(n, {
				state: "neutral",
				tone: p,
				size: m,
				count: f + 1,
				icon: r,
				className: "steps__number"
			})
		}), /* @__PURE__ */ s("div", {
			className: "steps__body",
			children: [/* @__PURE__ */ o(e, {
				level: h,
				size: g,
				className: "steps__title",
				children: t
			}), i]
		})]
	});
}
//#endregion
export { f as Step, d as Steps };
