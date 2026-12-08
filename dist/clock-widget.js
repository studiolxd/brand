'use client';
import './clock-widget.css';
import { r as e } from "./_shared/brandmessagescontext.js";
import { VisuallyHidden as t } from "./visually-hidden.js";
import { Button as n } from "./button.js";
import { Heading as ee } from "./heading.js";
import { t as r } from "./_shared/alert.js";
import { a as i, i as a, n as te, o, r as s, s as c, t as l } from "./_shared/table.js";
import { forwardRef as u, useEffect as d, useState as ne } from "react";
import { Fragment as re, jsx as f, jsxs as p } from "react/jsx-runtime";
//#region src/stories/molecules/ClockWidget/clockDuration.ts
function m(e, t) {
	let n = e.end ?? t;
	return Math.max(0, Math.round((n.getTime() - e.start.getTime()) / 6e4));
}
function h(e, t) {
	return e.reduce((e, n) => e + m(n, t), 0);
}
function g(e) {
	return e.some((e) => e.end === null || e.end === void 0);
}
//#endregion
//#region src/stories/messages/es/clockWidget.ts
var _ = {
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
}, v = u(function({ entries: u, date: v, dayState: y = "working", onClockIn: b, onClockOut: x, pending: S = !1, disabled: C = !1, error: w, now: T, locale: ie = "es-ES", timeZone: ae, headingLevel: oe = 2, showEntries: se = !0, elapsedLabelHidden: ce = !1, blockActions: E = !1, footer: D, titleLabel: O, clockInLabel: k, clockOutLabel: A, pendingLabel: j, elapsedLabel: M, notStartedLabel: N, dayStateLabel: P, statusLabel: F, statusTone: I, primaryAction: L, formatDuration: R, className: z, ...B }, V) {
	let H = e("clockWidget", _), U = g(u), W = U && T === void 0, [le, ue] = ne(() => Date.now());
	d(() => {
		if (!W) return;
		let e = setInterval(() => ue(Date.now()), 1e3);
		return () => clearInterval(e);
	}, [W]);
	let G = T ?? new Date(le), K = new Intl.DateTimeFormat(ie, {
		hour: "2-digit",
		minute: "2-digit",
		timeZone: ae
	}), q = (e) => (R ?? H("durationValue"))(Math.floor(e / 60), e % 60), J = h(u, G), Y = y === "working", X = F || (P ?? (Y ? null : H(y === "vacation" ? "vacation" : y === "absence" ? "absence" : "nonWorking"))), de = (I ?? (U ? "active" : "neutral")) === "active", Z = u.length > 0, Q = (e) => S ? H("pending", j) : e, $ = L ? /* @__PURE__ */ f("p", {
		className: "clock-widget__actions",
		children: /* @__PURE__ */ f(n, {
			type: "button",
			variant: L.destructive ? "outline" : "primary",
			destructive: L.destructive,
			block: E,
			disabled: S || C,
			onClick: L.onAction,
			children: Q(L.label)
		})
	}) : Y && U && x ? /* @__PURE__ */ f("p", {
		className: "clock-widget__actions",
		children: /* @__PURE__ */ f(n, {
			type: "button",
			variant: "outline",
			destructive: !0,
			block: E,
			disabled: S || C,
			onClick: x,
			children: Q(H("clockOut", A))
		})
	}) : Y && !U && b ? /* @__PURE__ */ f("p", {
		className: "clock-widget__actions",
		children: /* @__PURE__ */ f(n, {
			type: "button",
			variant: "primary",
			block: E,
			disabled: S || C,
			onClick: b,
			children: Q(H("clockIn", k))
		})
	}) : null;
	return /* @__PURE__ */ p("section", {
		ref: V,
		className: ["clock-widget", z].filter(Boolean).join(" "),
		...B,
		children: [
			/* @__PURE__ */ p("div", {
				className: "clock-widget__header",
				children: [
					/* @__PURE__ */ f(ee, {
						level: oe,
						children: H("title", O)
					}),
					v ? /* @__PURE__ */ f("p", {
						className: "clock-widget__date",
						children: v
					}) : null,
					X ? /* @__PURE__ */ p("p", {
						className: "clock-widget__status",
						role: "status",
						children: [/* @__PURE__ */ f("span", {
							className: ["clock-widget__dot", de ? "clock-widget__dot--open" : ""].filter(Boolean).join(" "),
							"aria-hidden": "true"
						}), X]
					}) : null
				]
			}),
			w ? /* @__PURE__ */ f(r, {
				tone: "error",
				children: w
			}) : null,
			Y || Z ? /* @__PURE__ */ p(re, { children: [
				Z ? /* @__PURE__ */ p("p", {
					className: "clock-widget__elapsed",
					children: [/* @__PURE__ */ f("span", {
						className: "clock-widget__elapsed-value",
						role: "timer",
						children: q(J)
					}), ce ? /* @__PURE__ */ f(t, { children: H("elapsed", M) }) : /* @__PURE__ */ f("span", {
						className: "clock-widget__elapsed-label",
						children: H("elapsed", M)
					})]
				}) : /* @__PURE__ */ f("p", {
					className: "clock-widget__not-started",
					children: H("notStarted", N)
				}),
				$,
				se && Z ? /* @__PURE__ */ p(l, {
					caption: H("entries"),
					size: "sm",
					children: [
						/* @__PURE__ */ f(i, { children: /* @__PURE__ */ p(c, { children: [
							/* @__PURE__ */ f(o, { children: H("in") }),
							/* @__PURE__ */ f(o, { children: H("out") }),
							/* @__PURE__ */ f(o, { children: H("duration") })
						] }) }),
						/* @__PURE__ */ f(te, { children: u.map((e) => /* @__PURE__ */ p(c, { children: [
							/* @__PURE__ */ f(s, { children: K.format(e.start) }),
							/* @__PURE__ */ f(s, { children: e.end ? K.format(e.end) : H("running") }),
							/* @__PURE__ */ f(s, { children: q(m(e, G)) })
						] }, e.id)) }),
						u.length > 1 ? /* @__PURE__ */ f(a, { children: /* @__PURE__ */ p(c, { children: [/* @__PURE__ */ f(s, {
							colSpan: 2,
							children: H("total")
						}), /* @__PURE__ */ f(s, { children: q(J) })] }) }) : null
					]
				}) : null
			] }) : $,
			D ? /* @__PURE__ */ f("div", {
				className: "clock-widget__footer",
				children: D
			}) : null
		]
	});
});
//#endregion
export { v as ClockWidget };
