'use client';
import './clock-widget.css';
import { r as e } from "./_shared/brandmessagescontext.js";
import { VisuallyHidden as t } from "./visually-hidden.js";
import { Button as n } from "./button.js";
import { Heading as r } from "./heading.js";
import { t as i } from "./_shared/alert.js";
import { a as ee, i as te, n as ne, o as a, r as o, s, t as re } from "./_shared/table.js";
import { forwardRef as c, useEffect as ie, useId as ae, useState as l } from "react";
import { Fragment as u, jsx as d, jsxs as f } from "react/jsx-runtime";
//#region src/stories/molecules/ClockWidget/clockDuration.ts
function p(e, t) {
	let n = e.end ?? t;
	return Math.max(0, Math.round((n.getTime() - e.start.getTime()) / 6e4));
}
function oe(e, t) {
	return e.reduce((e, n) => e + p(n, t), 0);
}
function se(e) {
	return e.some((e) => e.end === null || e.end === void 0);
}
//#endregion
//#region src/stories/messages/es/clockWidget.ts
var ce = {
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
	durationValue: (e, t) => e === 0 ? `${t} min` : t === 0 ? `${e} h` : `${e} h ${t} min`,
	durationSpoken: (e, t) => {
		let n = `${e} ${e === 1 ? "hora" : "horas"}`, r = `${t} ${t === 1 ? "minuto" : "minutos"}`;
		return e === 0 ? r : t === 0 ? n : `${n} ${r}`;
	},
	entryLabel: (e, t, n) => `De ${e} a ${t}, ${n}`,
	entryRunningLabel: (e, t) => `Desde ${/^0?1\D/.test(e) ? "la" : "las"} ${e}, en curso, ${t}`
}, m = c(function({ entries: c, date: m, dayState: h = "working", onClockIn: g, onClockOut: _, pending: v = !1, disabled: y = !1, error: b, now: x, locale: le = "es-ES", timeZone: ue, headingLevel: de = 2, showTitle: S = !0, showEntries: fe = !0, elapsedLabelHidden: pe = !1, blockActions: C = !1, beforeActions: w, footer: T, titleLabel: E, clockInLabel: me, clockOutLabel: he, pendingLabel: ge, elapsedLabel: D, notStartedLabel: _e, dayStateLabel: O, statusLabel: k, statusTone: A, primaryAction: j, formatDuration: M, className: N, ...P }, F) {
	let I = e("clockWidget", ce), L = ae(), R = se(c), z = R && x === void 0, [ve, ye] = l(() => Date.now());
	ie(() => {
		if (!z) return;
		let e = setInterval(() => ye(Date.now()), 1e3);
		return () => clearInterval(e);
	}, [z]);
	let B = x ?? new Date(ve), V = new Intl.DateTimeFormat(le, {
		hour: "2-digit",
		minute: "2-digit",
		timeZone: ue
	}), H = (e) => (M ?? I("durationValue"))(Math.floor(e / 60), e % 60), U = oe(c, B), W = (e) => I("durationSpoken")(Math.floor(e / 60), e % 60), G = c.map((e) => {
		let t = V.format(e.start), n = p(e, B), r = e.end ? V.format(e.end) : I("running");
		return {
			id: e.id,
			inicio: t,
			fin: r,
			duracion: H(n),
			lectura: e.end ? I("entryLabel")(t, r, W(n)) : I("entryRunningLabel")(t, W(n))
		};
	}), K = c.length > 1, q = h === "working", J = k || (O ?? (q ? null : I(h === "vacation" ? "vacation" : h === "absence" ? "absence" : "nonWorking"))), be = (A ?? (R ? "active" : "neutral")) === "active", Y = c.length > 0, X = (e) => v ? I("pending", ge) : e, Z = j ? /* @__PURE__ */ d("p", {
		className: "clock-widget__actions",
		children: /* @__PURE__ */ d(n, {
			type: "button",
			variant: j.destructive ? "outline" : "primary",
			destructive: j.destructive,
			block: C,
			disabled: v || y,
			onClick: j.onAction,
			children: X(j.label)
		})
	}) : q && R && _ ? /* @__PURE__ */ d("p", {
		className: "clock-widget__actions",
		children: /* @__PURE__ */ d(n, {
			type: "button",
			variant: "outline",
			destructive: !0,
			block: C,
			disabled: v || y,
			onClick: _,
			children: X(I("clockOut", he))
		})
	}) : q && !R && g ? /* @__PURE__ */ d("p", {
		className: "clock-widget__actions",
		children: /* @__PURE__ */ d(n, {
			type: "button",
			variant: "primary",
			block: C,
			disabled: v || y,
			onClick: g,
			children: X(I("clockIn", me))
		})
	}) : null, Q = Z ? /* @__PURE__ */ f(u, { children: [w ? /* @__PURE__ */ d("div", {
		className: "clock-widget__before-actions",
		children: w
	}) : null, Z] }) : null, $ = I("title", E), xe = P["aria-label"] !== void 0 || P["aria-labelledby"] !== void 0 ? {} : S ? { "aria-labelledby": L } : { "aria-label": $ }, Se = S || !!m || !!J;
	return /* @__PURE__ */ f("section", {
		ref: F,
		className: ["clock-widget", N].filter(Boolean).join(" "),
		...xe,
		...P,
		children: [
			Se ? /* @__PURE__ */ f("div", {
				className: "clock-widget__header",
				children: [
					S ? /* @__PURE__ */ d(r, {
						id: L,
						level: de,
						children: $
					}) : null,
					m ? /* @__PURE__ */ d("p", {
						className: "clock-widget__date",
						children: m
					}) : null,
					J ? /* @__PURE__ */ f("p", {
						className: "clock-widget__status",
						role: "status",
						children: [/* @__PURE__ */ d("span", {
							className: ["clock-widget__dot", be ? "clock-widget__dot--open" : ""].filter(Boolean).join(" "),
							"aria-hidden": "true"
						}), J]
					}) : null
				]
			}) : null,
			b ? /* @__PURE__ */ d(i, {
				tone: "error",
				children: b
			}) : null,
			q || Y ? /* @__PURE__ */ f(u, { children: [
				Y ? /* @__PURE__ */ f("p", {
					className: "clock-widget__elapsed",
					children: [/* @__PURE__ */ d("span", {
						className: "clock-widget__elapsed-value",
						role: "timer",
						children: H(U)
					}), pe ? /* @__PURE__ */ d(t, { children: I("elapsed", D) }) : /* @__PURE__ */ d("span", {
						className: "clock-widget__elapsed-label",
						children: I("elapsed", D)
					})]
				}) : /* @__PURE__ */ d("p", {
					className: "clock-widget__not-started",
					children: I("notStarted", _e)
				}),
				Q,
				fe && Y ? /* @__PURE__ */ f("div", {
					className: "clock-widget__entries",
					children: [/* @__PURE__ */ d("div", {
						className: "clock-widget__table",
						children: /* @__PURE__ */ f(re, {
							size: "sm",
							"aria-hidden": "true",
							children: [
								/* @__PURE__ */ d(ee, { children: /* @__PURE__ */ f(s, { children: [
									/* @__PURE__ */ d(a, { children: I("in") }),
									/* @__PURE__ */ d(a, { children: I("out") }),
									/* @__PURE__ */ d(a, { children: I("duration") })
								] }) }),
								/* @__PURE__ */ d(ne, { children: G.map((e) => /* @__PURE__ */ f(s, { children: [
									/* @__PURE__ */ d(o, { children: e.inicio }),
									/* @__PURE__ */ d(o, { children: e.fin }),
									/* @__PURE__ */ d(o, { children: e.duracion })
								] }, e.id)) }),
								K ? /* @__PURE__ */ d(te, { children: /* @__PURE__ */ f(s, { children: [/* @__PURE__ */ d(o, {
									colSpan: 2,
									children: I("total")
								}), /* @__PURE__ */ d(o, { children: H(U) })] }) }) : null
							]
						})
					}), /* @__PURE__ */ f("ul", {
						className: "clock-widget__stack",
						"aria-label": I("entries"),
						children: [G.map((e) => /* @__PURE__ */ f("li", {
							className: "clock-widget__stack-item",
							children: [/* @__PURE__ */ f("span", {
								className: "clock-widget__stack-visual",
								"aria-hidden": "true",
								children: [/* @__PURE__ */ f("span", { children: [
									/* @__PURE__ */ f("span", {
										className: "clock-widget__stack-time",
										children: [e.inicio, "\xA0–"]
									}),
									" ",
									/* @__PURE__ */ d("span", {
										className: "clock-widget__stack-time",
										children: e.fin
									})
								] }), /* @__PURE__ */ d("span", { children: e.duracion })]
							}), /* @__PURE__ */ d(t, { children: e.lectura })]
						}, e.id)), K ? /* @__PURE__ */ f("li", {
							className: "clock-widget__stack-item clock-widget__stack-item--total",
							children: [/* @__PURE__ */ f("span", {
								className: "clock-widget__stack-visual",
								"aria-hidden": "true",
								children: [/* @__PURE__ */ d("span", { children: I("total") }), /* @__PURE__ */ d("span", { children: H(U) })]
							}), /* @__PURE__ */ d(t, { children: `${I("total")}, ${W(U)}` })]
						}) : null]
					})]
				}) : null
			] }) : Q,
			T ? /* @__PURE__ */ d("div", {
				className: "clock-widget__footer",
				children: T
			}) : null
		]
	});
});
//#endregion
export { m as ClockWidget };
