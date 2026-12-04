'use client';
import './clock-widget.css';
import { r as e } from "./_shared/brandmessagescontext.js";
import { VisuallyHidden as t } from "./visually-hidden.js";
import { Button as n } from "./button.js";
import { Heading as ee } from "./heading.js";
import { t as r } from "./_shared/alert.js";
import { a as i, i as a, n as o, o as s, r as c, s as l, t as u } from "./_shared/table.js";
import { forwardRef as d, useEffect as f, useState as p } from "react";
import { Fragment as te, jsx as m, jsxs as h } from "react/jsx-runtime";
//#region src/stories/molecules/ClockWidget/clockDuration.ts
function g(e, t) {
	let n = e.end ?? t;
	return Math.max(0, Math.round((n.getTime() - e.start.getTime()) / 6e4));
}
function _(e, t) {
	return e.reduce((e, n) => e + g(n, t), 0);
}
function v(e) {
	return e.some((e) => e.end === null || e.end === void 0);
}
//#endregion
//#region src/stories/messages/es/clockWidget.ts
var y = {
	title: "Fichaje",
	clockIn: "Fichar entrada",
	clockOut: "Fichar salida",
	pending: "Fichando…",
	elapsed: "Trabajado hoy",
	notStarted: "No has fichado aún",
	entries: "Fichajes de hoy",
	in: "Entrada",
	out: "Salida",
	duration: "Duración",
	running: "en curso",
	total: "Total",
	nonWorking: "Día no laborable",
	vacation: "Día de vacaciones",
	absence: "Día de ausencia",
	durationValue: (e, t) => e === 0 ? `${t} min` : t === 0 ? `${e} h` : `${e} h ${t} min`
}, b = d(function({ entries: d, date: b, dayState: x = "working", onClockIn: S, onClockOut: C, pending: w = !1, disabled: T = !1, error: E, now: D, locale: ne = "es-ES", timeZone: re, headingLevel: ie = 2, showEntries: O = !0, elapsedLabelHidden: k = !1, blockActions: A = !1, footer: j, titleLabel: M, clockInLabel: N, clockOutLabel: P, pendingLabel: F, elapsedLabel: I, notStartedLabel: L, dayStateLabel: R, formatDuration: z, className: B, ...V }, H) {
	let U = e("clockWidget", y), W = v(d), G = W && D === void 0, [K, q] = p(() => Date.now());
	f(() => {
		if (!G) return;
		let e = setInterval(() => q(Date.now()), 1e3);
		return () => clearInterval(e);
	}, [G]);
	let J = D ?? new Date(K), Y = new Intl.DateTimeFormat(ne, {
		hour: "2-digit",
		minute: "2-digit",
		timeZone: re
	}), X = (e) => (z ?? U("durationValue"))(Math.floor(e / 60), e % 60), Z = _(d, J), Q = x === "working", $ = R ?? (Q ? null : U(x === "vacation" ? "vacation" : x === "absence" ? "absence" : "nonWorking"));
	return /* @__PURE__ */ h("section", {
		ref: H,
		className: ["clock-widget", B].filter(Boolean).join(" "),
		...V,
		children: [
			/* @__PURE__ */ h("div", {
				className: "clock-widget__header",
				children: [
					/* @__PURE__ */ m(ee, {
						level: ie,
						children: U("title", M)
					}),
					b ? /* @__PURE__ */ m("p", {
						className: "clock-widget__date",
						children: b
					}) : null,
					$ ? /* @__PURE__ */ h("p", {
						className: "clock-widget__status",
						children: [/* @__PURE__ */ m("span", {
							className: ["clock-widget__dot", W ? "clock-widget__dot--open" : ""].filter(Boolean).join(" "),
							"aria-hidden": "true"
						}), $]
					}) : null
				]
			}),
			E ? /* @__PURE__ */ m(r, {
				tone: "error",
				children: E
			}) : null,
			Q ? /* @__PURE__ */ h(te, { children: [
				d.length === 0 ? /* @__PURE__ */ m("p", {
					className: "clock-widget__not-started",
					children: U("notStarted", L)
				}) : /* @__PURE__ */ h("p", {
					className: "clock-widget__elapsed",
					children: [/* @__PURE__ */ m("span", {
						className: "clock-widget__elapsed-value",
						role: "timer",
						children: X(Z)
					}), k ? /* @__PURE__ */ m(t, { children: U("elapsed", I) }) : /* @__PURE__ */ m("span", {
						className: "clock-widget__elapsed-label",
						children: U("elapsed", I)
					})]
				}),
				W && C ? /* @__PURE__ */ m("p", {
					className: "clock-widget__actions",
					children: /* @__PURE__ */ m(n, {
						type: "button",
						variant: "outline",
						destructive: !0,
						block: A,
						disabled: w || T,
						onClick: C,
						children: w ? U("pending", F) : U("clockOut", P)
					})
				}) : null,
				!W && S ? /* @__PURE__ */ m("p", {
					className: "clock-widget__actions",
					children: /* @__PURE__ */ m(n, {
						type: "button",
						variant: "primary",
						block: A,
						disabled: w || T,
						onClick: S,
						children: w ? U("pending", F) : U("clockIn", N)
					})
				}) : null,
				O && d.length > 0 ? /* @__PURE__ */ h(u, {
					caption: U("entries"),
					size: "sm",
					children: [
						/* @__PURE__ */ m(i, { children: /* @__PURE__ */ h(l, { children: [
							/* @__PURE__ */ m(s, { children: U("in") }),
							/* @__PURE__ */ m(s, { children: U("out") }),
							/* @__PURE__ */ m(s, { children: U("duration") })
						] }) }),
						/* @__PURE__ */ m(o, { children: d.map((e) => /* @__PURE__ */ h(l, { children: [
							/* @__PURE__ */ m(c, { children: Y.format(e.start) }),
							/* @__PURE__ */ m(c, { children: e.end ? Y.format(e.end) : U("running") }),
							/* @__PURE__ */ m(c, { children: X(g(e, J)) })
						] }, e.id)) }),
						d.length > 1 ? /* @__PURE__ */ m(a, { children: /* @__PURE__ */ h(l, { children: [/* @__PURE__ */ m(c, {
							colSpan: 2,
							children: U("total")
						}), /* @__PURE__ */ m(c, { children: X(Z) })] }) }) : null
					]
				}) : null
			] }) : null,
			j ? /* @__PURE__ */ m("div", {
				className: "clock-widget__footer",
				children: j
			}) : null
		]
	});
});
//#endregion
export { b as ClockWidget };
