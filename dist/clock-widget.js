'use client';
import './clock-widget.css';
import { r as e } from "./_shared/brandmessagescontext.js";
import { VisuallyHidden as t } from "./visually-hidden.js";
import { Button as n } from "./button.js";
import { Heading as r } from "./heading.js";
import { t as ee } from "./_shared/alert.js";
import { a as te, i as ne, n as i, o as a, r as o, s, t as c } from "./_shared/table.js";
import { forwardRef as l, useEffect as u, useId as d, useState as re } from "react";
import { Fragment as ie, jsx as f, jsxs as p } from "react/jsx-runtime";
//#region src/stories/molecules/ClockWidget/clockDuration.ts
function m(e, t) {
	let n = e.end ?? t;
	return Math.max(0, Math.round((n.getTime() - e.start.getTime()) / 6e4));
}
function ae(e, t) {
	return e.reduce((e, n) => e + m(n, t), 0);
}
function oe(e) {
	return e.some((e) => e.end === null || e.end === void 0);
}
//#endregion
//#region src/stories/messages/es/clockWidget.ts
var se = {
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
}, h = l(function({ entries: l, date: h, dayState: g = "working", onClockIn: _, onClockOut: v, pending: y = !1, disabled: b = !1, error: x, now: S, locale: ce = "es-ES", timeZone: le, headingLevel: ue = 2, showTitle: C = !0, showEntries: de = !0, elapsedLabelHidden: fe = !1, blockActions: w = !1, footer: T, titleLabel: pe, clockInLabel: E, clockOutLabel: me, pendingLabel: he, elapsedLabel: D, notStartedLabel: O, dayStateLabel: k, statusLabel: A, statusTone: j, primaryAction: M, formatDuration: N, className: P, ...F }, I) {
	let L = e("clockWidget", se), R = d(), z = oe(l), B = z && S === void 0, [ge, _e] = re(() => Date.now());
	u(() => {
		if (!B) return;
		let e = setInterval(() => _e(Date.now()), 1e3);
		return () => clearInterval(e);
	}, [B]);
	let V = S ?? new Date(ge), H = new Intl.DateTimeFormat(ce, {
		hour: "2-digit",
		minute: "2-digit",
		timeZone: le
	}), U = (e) => (N ?? L("durationValue"))(Math.floor(e / 60), e % 60), W = ae(l, V), G = (e) => L("durationSpoken")(Math.floor(e / 60), e % 60), K = l.map((e) => {
		let t = H.format(e.start), n = m(e, V), r = e.end ? H.format(e.end) : L("running");
		return {
			id: e.id,
			inicio: t,
			fin: r,
			duracion: U(n),
			lectura: e.end ? L("entryLabel")(t, r, G(n)) : L("entryRunningLabel")(t, G(n))
		};
	}), q = l.length > 1, J = g === "working", Y = A || (k ?? (J ? null : L(g === "vacation" ? "vacation" : g === "absence" ? "absence" : "nonWorking"))), ve = (j ?? (z ? "active" : "neutral")) === "active", X = l.length > 0, Z = (e) => y ? L("pending", he) : e, Q = M ? /* @__PURE__ */ f("p", {
		className: "clock-widget__actions",
		children: /* @__PURE__ */ f(n, {
			type: "button",
			variant: M.destructive ? "outline" : "primary",
			destructive: M.destructive,
			block: w,
			disabled: y || b,
			onClick: M.onAction,
			children: Z(M.label)
		})
	}) : J && z && v ? /* @__PURE__ */ f("p", {
		className: "clock-widget__actions",
		children: /* @__PURE__ */ f(n, {
			type: "button",
			variant: "outline",
			destructive: !0,
			block: w,
			disabled: y || b,
			onClick: v,
			children: Z(L("clockOut", me))
		})
	}) : J && !z && _ ? /* @__PURE__ */ f("p", {
		className: "clock-widget__actions",
		children: /* @__PURE__ */ f(n, {
			type: "button",
			variant: "primary",
			block: w,
			disabled: y || b,
			onClick: _,
			children: Z(L("clockIn", E))
		})
	}) : null, $ = L("title", pe), ye = F["aria-label"] !== void 0 || F["aria-labelledby"] !== void 0 ? {} : C ? { "aria-labelledby": R } : { "aria-label": $ }, be = C || !!h || !!Y;
	return /* @__PURE__ */ p("section", {
		ref: I,
		className: ["clock-widget", P].filter(Boolean).join(" "),
		...ye,
		...F,
		children: [
			be ? /* @__PURE__ */ p("div", {
				className: "clock-widget__header",
				children: [
					C ? /* @__PURE__ */ f(r, {
						id: R,
						level: ue,
						children: $
					}) : null,
					h ? /* @__PURE__ */ f("p", {
						className: "clock-widget__date",
						children: h
					}) : null,
					Y ? /* @__PURE__ */ p("p", {
						className: "clock-widget__status",
						role: "status",
						children: [/* @__PURE__ */ f("span", {
							className: ["clock-widget__dot", ve ? "clock-widget__dot--open" : ""].filter(Boolean).join(" "),
							"aria-hidden": "true"
						}), Y]
					}) : null
				]
			}) : null,
			x ? /* @__PURE__ */ f(ee, {
				tone: "error",
				children: x
			}) : null,
			J || X ? /* @__PURE__ */ p(ie, { children: [
				X ? /* @__PURE__ */ p("p", {
					className: "clock-widget__elapsed",
					children: [/* @__PURE__ */ f("span", {
						className: "clock-widget__elapsed-value",
						role: "timer",
						children: U(W)
					}), fe ? /* @__PURE__ */ f(t, { children: L("elapsed", D) }) : /* @__PURE__ */ f("span", {
						className: "clock-widget__elapsed-label",
						children: L("elapsed", D)
					})]
				}) : /* @__PURE__ */ f("p", {
					className: "clock-widget__not-started",
					children: L("notStarted", O)
				}),
				Q,
				de && X ? /* @__PURE__ */ p("div", {
					className: "clock-widget__entries",
					children: [/* @__PURE__ */ f("div", {
						className: "clock-widget__table",
						children: /* @__PURE__ */ p(c, {
							size: "sm",
							"aria-hidden": "true",
							children: [
								/* @__PURE__ */ f(te, { children: /* @__PURE__ */ p(s, { children: [
									/* @__PURE__ */ f(a, { children: L("in") }),
									/* @__PURE__ */ f(a, { children: L("out") }),
									/* @__PURE__ */ f(a, { children: L("duration") })
								] }) }),
								/* @__PURE__ */ f(i, { children: K.map((e) => /* @__PURE__ */ p(s, { children: [
									/* @__PURE__ */ f(o, { children: e.inicio }),
									/* @__PURE__ */ f(o, { children: e.fin }),
									/* @__PURE__ */ f(o, { children: e.duracion })
								] }, e.id)) }),
								q ? /* @__PURE__ */ f(ne, { children: /* @__PURE__ */ p(s, { children: [/* @__PURE__ */ f(o, {
									colSpan: 2,
									children: L("total")
								}), /* @__PURE__ */ f(o, { children: U(W) })] }) }) : null
							]
						})
					}), /* @__PURE__ */ p("ul", {
						className: "clock-widget__stack",
						"aria-label": L("entries"),
						children: [K.map((e) => /* @__PURE__ */ p("li", {
							className: "clock-widget__stack-item",
							children: [/* @__PURE__ */ p("span", {
								className: "clock-widget__stack-visual",
								"aria-hidden": "true",
								children: [/* @__PURE__ */ p("span", { children: [
									/* @__PURE__ */ p("span", {
										className: "clock-widget__stack-time",
										children: [e.inicio, "\xA0–"]
									}),
									" ",
									/* @__PURE__ */ f("span", {
										className: "clock-widget__stack-time",
										children: e.fin
									})
								] }), /* @__PURE__ */ f("span", { children: e.duracion })]
							}), /* @__PURE__ */ f(t, { children: e.lectura })]
						}, e.id)), q ? /* @__PURE__ */ p("li", {
							className: "clock-widget__stack-item clock-widget__stack-item--total",
							children: [/* @__PURE__ */ p("span", {
								className: "clock-widget__stack-visual",
								"aria-hidden": "true",
								children: [/* @__PURE__ */ f("span", { children: L("total") }), /* @__PURE__ */ f("span", { children: U(W) })]
							}), /* @__PURE__ */ f(t, { children: `${L("total")}, ${G(W)}` })]
						}) : null]
					})]
				}) : null
			] }) : Q,
			T ? /* @__PURE__ */ f("div", {
				className: "clock-widget__footer",
				children: T
			}) : null
		]
	});
});
//#endregion
export { h as ClockWidget };
