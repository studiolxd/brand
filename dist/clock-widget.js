'use client';
import './clock-widget.css';
import { r as e } from "./_shared/brandmessagescontext.js";
import { VisuallyHidden as t } from "./visually-hidden.js";
import { Button as n } from "./button.js";
import { Heading as r } from "./heading.js";
import { t as ee } from "./_shared/alert.js";
import { a as te, i as ne, n as i, o as a, r as o, s, t as c } from "./_shared/table.js";
import { forwardRef as l, useEffect as u, useState as d } from "react";
import { Fragment as f, jsx as p, jsxs as m } from "react/jsx-runtime";
//#region src/stories/molecules/ClockWidget/clockDuration.ts
function h(e, t) {
	let n = e.end ?? t;
	return Math.max(0, Math.round((n.getTime() - e.start.getTime()) / 6e4));
}
function re(e, t) {
	return e.reduce((e, n) => e + h(n, t), 0);
}
function ie(e) {
	return e.some((e) => e.end === null || e.end === void 0);
}
//#endregion
//#region src/stories/messages/es/clockWidget.ts
var g = {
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
}, _ = l(function({ entries: l, date: _, dayState: v = "working", onClockIn: y, onClockOut: b, pending: x = !1, disabled: S = !1, error: C, now: w, locale: ae = "es-ES", timeZone: oe, headingLevel: se = 2, showEntries: ce = !0, elapsedLabelHidden: le = !1, blockActions: T = !1, footer: E, titleLabel: ue, clockInLabel: de, clockOutLabel: D, pendingLabel: O, elapsedLabel: k, notStartedLabel: A, dayStateLabel: j, statusLabel: M, statusTone: N, primaryAction: P, formatDuration: F, className: I, ...L }, R) {
	let z = e("clockWidget", g), B = ie(l), V = B && w === void 0, [fe, pe] = d(() => Date.now());
	u(() => {
		if (!V) return;
		let e = setInterval(() => pe(Date.now()), 1e3);
		return () => clearInterval(e);
	}, [V]);
	let H = w ?? new Date(fe), U = new Intl.DateTimeFormat(ae, {
		hour: "2-digit",
		minute: "2-digit",
		timeZone: oe
	}), W = (e) => (F ?? z("durationValue"))(Math.floor(e / 60), e % 60), G = re(l, H), K = (e) => z("durationSpoken")(Math.floor(e / 60), e % 60), q = l.map((e) => {
		let t = U.format(e.start), n = h(e, H), r = e.end ? U.format(e.end) : z("running");
		return {
			id: e.id,
			inicio: t,
			fin: r,
			duracion: W(n),
			lectura: e.end ? z("entryLabel")(t, r, K(n)) : z("entryRunningLabel")(t, K(n))
		};
	}), J = l.length > 1, Y = v === "working", X = M || (j ?? (Y ? null : z(v === "vacation" ? "vacation" : v === "absence" ? "absence" : "nonWorking"))), me = (N ?? (B ? "active" : "neutral")) === "active", Z = l.length > 0, Q = (e) => x ? z("pending", O) : e, $ = P ? /* @__PURE__ */ p("p", {
		className: "clock-widget__actions",
		children: /* @__PURE__ */ p(n, {
			type: "button",
			variant: P.destructive ? "outline" : "primary",
			destructive: P.destructive,
			block: T,
			disabled: x || S,
			onClick: P.onAction,
			children: Q(P.label)
		})
	}) : Y && B && b ? /* @__PURE__ */ p("p", {
		className: "clock-widget__actions",
		children: /* @__PURE__ */ p(n, {
			type: "button",
			variant: "outline",
			destructive: !0,
			block: T,
			disabled: x || S,
			onClick: b,
			children: Q(z("clockOut", D))
		})
	}) : Y && !B && y ? /* @__PURE__ */ p("p", {
		className: "clock-widget__actions",
		children: /* @__PURE__ */ p(n, {
			type: "button",
			variant: "primary",
			block: T,
			disabled: x || S,
			onClick: y,
			children: Q(z("clockIn", de))
		})
	}) : null;
	return /* @__PURE__ */ m("section", {
		ref: R,
		className: ["clock-widget", I].filter(Boolean).join(" "),
		...L,
		children: [
			/* @__PURE__ */ m("div", {
				className: "clock-widget__header",
				children: [
					/* @__PURE__ */ p(r, {
						level: se,
						children: z("title", ue)
					}),
					_ ? /* @__PURE__ */ p("p", {
						className: "clock-widget__date",
						children: _
					}) : null,
					X ? /* @__PURE__ */ m("p", {
						className: "clock-widget__status",
						role: "status",
						children: [/* @__PURE__ */ p("span", {
							className: ["clock-widget__dot", me ? "clock-widget__dot--open" : ""].filter(Boolean).join(" "),
							"aria-hidden": "true"
						}), X]
					}) : null
				]
			}),
			C ? /* @__PURE__ */ p(ee, {
				tone: "error",
				children: C
			}) : null,
			Y || Z ? /* @__PURE__ */ m(f, { children: [
				Z ? /* @__PURE__ */ m("p", {
					className: "clock-widget__elapsed",
					children: [/* @__PURE__ */ p("span", {
						className: "clock-widget__elapsed-value",
						role: "timer",
						children: W(G)
					}), le ? /* @__PURE__ */ p(t, { children: z("elapsed", k) }) : /* @__PURE__ */ p("span", {
						className: "clock-widget__elapsed-label",
						children: z("elapsed", k)
					})]
				}) : /* @__PURE__ */ p("p", {
					className: "clock-widget__not-started",
					children: z("notStarted", A)
				}),
				$,
				ce && Z ? /* @__PURE__ */ m("div", {
					className: "clock-widget__entries",
					children: [/* @__PURE__ */ p("div", {
						className: "clock-widget__table",
						children: /* @__PURE__ */ m(c, {
							size: "sm",
							"aria-hidden": "true",
							children: [
								/* @__PURE__ */ p(te, { children: /* @__PURE__ */ m(s, { children: [
									/* @__PURE__ */ p(a, { children: z("in") }),
									/* @__PURE__ */ p(a, { children: z("out") }),
									/* @__PURE__ */ p(a, { children: z("duration") })
								] }) }),
								/* @__PURE__ */ p(i, { children: q.map((e) => /* @__PURE__ */ m(s, { children: [
									/* @__PURE__ */ p(o, { children: e.inicio }),
									/* @__PURE__ */ p(o, { children: e.fin }),
									/* @__PURE__ */ p(o, { children: e.duracion })
								] }, e.id)) }),
								J ? /* @__PURE__ */ p(ne, { children: /* @__PURE__ */ m(s, { children: [/* @__PURE__ */ p(o, {
									colSpan: 2,
									children: z("total")
								}), /* @__PURE__ */ p(o, { children: W(G) })] }) }) : null
							]
						})
					}), /* @__PURE__ */ m("ul", {
						className: "clock-widget__stack",
						"aria-label": z("entries"),
						children: [q.map((e) => /* @__PURE__ */ m("li", {
							className: "clock-widget__stack-item",
							children: [/* @__PURE__ */ m("span", {
								className: "clock-widget__stack-visual",
								"aria-hidden": "true",
								children: [/* @__PURE__ */ m("span", { children: [
									/* @__PURE__ */ m("span", {
										className: "clock-widget__stack-time",
										children: [e.inicio, "\xA0–"]
									}),
									" ",
									/* @__PURE__ */ p("span", {
										className: "clock-widget__stack-time",
										children: e.fin
									})
								] }), /* @__PURE__ */ p("span", { children: e.duracion })]
							}), /* @__PURE__ */ p(t, { children: e.lectura })]
						}, e.id)), J ? /* @__PURE__ */ m("li", {
							className: "clock-widget__stack-item clock-widget__stack-item--total",
							children: [/* @__PURE__ */ m("span", {
								className: "clock-widget__stack-visual",
								"aria-hidden": "true",
								children: [/* @__PURE__ */ p("span", { children: z("total") }), /* @__PURE__ */ p("span", { children: W(G) })]
							}), /* @__PURE__ */ p(t, { children: `${z("total")}, ${K(G)}` })]
						}) : null]
					})]
				}) : null
			] }) : $,
			E ? /* @__PURE__ */ p("div", {
				className: "clock-widget__footer",
				children: E
			}) : null
		]
	});
});
//#endregion
export { _ as ClockWidget };
