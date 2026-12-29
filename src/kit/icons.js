import * as React from 'react'; const cn=(...args)=>args.filter(Boolean).join(' ');export default {
'icon-activity':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 78, 209, 333, 419, 450, 426, 358, 263, 163, 77, 20, 1)",
};
function ActivityIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M2 12h2.49a2 2 0 0 0 1.92-1.46l2.35-8.36a.25.25 0 0 1 .48 0l5.52 19.64a.25.25 0 0 0 .48 0l2.35-8.36A2 2 0 0 1 19.52 12H22", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } })));
}

return ActivityIcon})(),
'icon-alert':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const ROCK = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 23, 37, 39, 31, 16, 0, -13, -20, -20, -15, -7, 0, 5, 6, 5, 2, 1, 1)",
};
function AlertIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "12px 21px",
                transform: "rotate(calc(var(--move) * 0.1deg))",
                ...ROCK,
            } },
            React.createElement("path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }),
            React.createElement("path", { d: "M12 9v4" }),
            React.createElement("path", { d: "M12 17h.01", strokeWidth: 2 }))));
}

return AlertIcon})(),
'icon-align':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function AlignIcon({ state = "left", size = 24, label, className, ...props }) {
    const steps = { left: 0, center: 1, right: 2 }[state];
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M3 5h18" }),
        React.createElement("path", { d: "M3 12h12", className: MOTION, style: { transform: `translateX(${steps * 3}px)` } }),
        React.createElement("path", { d: "M3 19h14", className: MOTION, style: { transform: `translateX(${steps * 2}px)` } })));
}

return AlignIcon})(),
'icon-archive':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function ArchiveIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("rect", { x: "2", y: "3", width: "20", height: "5", rx: "1", className: MOTION, style: {
                transformOrigin: "2px 8px",
                transform: "translateY(calc(var(--move) * -1.5px)) rotate(calc(var(--move) * -3deg))",
            } }),
        React.createElement("path", { d: "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" }),
        React.createElement("path", { d: "M10 12h4" })));
}

return ArchiveIcon})(),
'icon-arrow-up-right':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function ArrowUpRightIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M7 17 17 7", className: MOTION, style: { transformOrigin: "7px 17px", transform: "scale(calc(1 + var(--move) * 0.12))" } }),
        React.createElement("path", { d: "M7 7h10v10", className: MOTION, style: { transform: "translate(calc(var(--move) * 1.2px), calc(var(--move) * -1.2px))" } })));
}

return ArrowUpRightIcon})(),
'icon-arrow':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const TURN = { right: 0, down: 90, left: 180, up: -90 };
function ArrowIcon({ direction = "right", active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-direction": direction, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("g", { style: { transformOrigin: "12px 12px", transform: `rotate(${TURN[direction]}deg)` } },
            React.createElement("path", { d: "M5 12h14", className: MOTION, style: { transformOrigin: "5px 12px", transform: "scaleX(calc(1 + var(--move) * 0.107))" } }),
            React.createElement("path", { d: "m12 5 7 7-7 7", className: MOTION, style: { transform: "translateX(calc(var(--move) * 1.5px))" } }))));
}

return ArrowIcon})(),
'icon-battery':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function BatteryIcon({ state = "full", size = 24, label, className, ...props }) {
    const charging = state === "charging";
    const bars = { full: 3, half: 2, low: 1, charging: 0 }[state];
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("rect", { x: "2", y: "6", width: "16", height: "12", rx: "2" }),
        React.createElement("path", { d: "M22 14v-4" }),
        [6, 10, 14].map((x, index) => (React.createElement("path", { key: x, d: `M${x} 10v4`, className: MOTION, style: {
                transformOrigin: `${x}px 12px`,
                opacity: index < bars ? 1 : 0,
                transform: index < bars ? "scaleY(1)" : "scaleY(0)",
            } }))),
        React.createElement("path", { d: "m10.75 9-2 3h2.5l-2 3", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: charging ? 1 : 0, strokeDashoffset: charging ? 0 : 1, transitionDelay: charging ? "60ms" : "0ms" } })));
}

return BatteryIcon})(),
'icon-bell':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// A fading swing, as multiples of the 0.1deg the bell turns. It needs no keyframes, and it ends upright.
const SWING = "linear(0, 41, 61, 54, 27, -7, -33, -42, -34, -14, 8, 23, 25, 18, 5, -6, -12, -11, -6, -1, 2, 3, 2, 1, 1)";
function BellIcon({ state = "idle", size = 24, label, className, ...props }) {
    const ringing = state === "ringing";
    const muted = state === "muted";
    const wave = (d) => (React.createElement("path", { d: d, pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: ringing ? 1 : 0, strokeDashoffset: ringing ? 0 : 1, transitionDelay: ringing ? "80ms" : "0ms" } }));
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        wave("M4 2C2.8 3.7 2 5.7 2 8"),
        wave("M20 2c1.2 1.7 2 3.7 2 6"),
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "12px 2px",
                transform: ringing ? "rotate(0.1deg)" : "rotate(0deg)",
                ...(ringing && { transitionDuration: "800ms", transitionTimingFunction: SWING }),
            } },
            React.createElement("path", { d: "M10.268 21a2 2 0 0 0 3.464 0" }),
            React.createElement("g", { style: { visibility: muted ? "visible" : "hidden", transition: muted ? "none" : "visibility 0s linear 250ms" } },
                React.createElement("path", { d: "M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742" }),
                React.createElement("path", { d: "M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05" })),
            React.createElement("path", { d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326", className: MOTION, style: { opacity: muted ? 0 : 1 } })),
        React.createElement("path", { d: "m2 2 20 20", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: muted ? 1 : 0, strokeDashoffset: muted ? 0 : 1 } })));
}

return BellIcon})(),
'icon-book':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const PAGE = {
    transitionDuration: "calc(var(--move) * 550ms)",
    // Opacity first, then transform.
    transitionTimingFunction: "linear(0, 1000 0% 99%, 1), cubic-bezier(0.45, 0, 0.3, 1)",
};
function BookIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M12 5v16" }),
        React.createElement("path", { d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" }),
        React.createElement("path", { d: "M12 5a5 5 0 0 1 4-2h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4a5 5 0 0 0-4 2", className: MOTION, style: {
                transformOrigin: "12px 12px",
                opacity: "calc(var(--move) * 0.001)",
                transform: "scaleX(calc(1 - var(--move) * 2))",
                ...PAGE,
            } })));
}

return BookIcon})(),
'icon-bookmark':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const RIBBON = "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z";
function BookmarkIcon({ state = "off", size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: RIBBON }),
        React.createElement("path", { d: RIBBON, fill: "currentColor", stroke: "none", className: MOTION, style: { transformOrigin: "12px 3px", transform: state === "saved" ? "scaleY(1)" : "scaleY(0)" } })));
}

return BookmarkIcon})(),
'icon-bot':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const BLINK = {
    transitionDuration: "calc(var(--move) * 320ms)",
    transitionTimingFunction: "linear(0, 300, 850, 900, 900, 600, 200, 1)",
};
function BotIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M12 8V4H8" }),
        React.createElement("path", { d: "M2 14h2" }),
        React.createElement("path", { d: "M20 14h2" }),
        React.createElement("rect", { x: "4", y: "8", width: "16", height: "12", rx: "2" }),
        React.createElement("path", { d: "M9 13v2M15 13v2", className: MOTION, style: {
                transformOrigin: "12px 14px",
                transform: "scaleY(calc(1 - var(--move) * 0.001))",
                ...BLINK,
            } })));
}

return BotIcon})(),
'icon-bug':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const WRIGGLE = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 36, 51, 41, 15, -13, -31, -31, -18, 0, 13, 17, 12, 4, -3, -5, -3, -1, 1)",
};
function BugIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M12 20v-9" }),
        React.createElement("path", { d: "M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z" }),
        React.createElement("path", { d: "M9 7.13V6a3 3 0 1 1 6 0v1.13" }),
        React.createElement("path", { d: "M14.12 3.88 16 2" }),
        React.createElement("path", { d: "m8 2 1.88 1.88" }),
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "12px 13px",
                transform: "rotate(calc(var(--move) * 0.1deg))",
                ...WRIGGLE,
            } },
            React.createElement("path", { d: "M3 5a4 4 0 0 0 3.55 3.97" }),
            React.createElement("path", { d: "M6 13H2" }),
            React.createElement("path", { d: "M3 21a4 4 0 0 1 3.81-4" })),
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "12px 13px",
                transform: "rotate(calc(var(--move) * -0.1deg))",
                ...WRIGGLE,
            } },
            React.createElement("path", { d: "M21 5a4 4 0 0 1-3.55 3.97" }),
            React.createElement("path", { d: "M22 13h-4" }),
            React.createElement("path", { d: "M21 21a4 4 0 0 0-3.81-4" }))));
}

return BugIcon})(),
'icon-building':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-opacity duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const DIM = {
    transitionDuration: "calc(var(--move) * 550ms)",
    transitionTimingFunction: "linear(0, 122, 325, 518, 652, 700, 662, 556, 409, 254, 120, 31, 1)",
};
function BuildingIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("rect", { x: "4", y: "2", width: "16", height: "20", rx: "2" }),
        React.createElement("path", { d: "M9 22v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" }),
        [14, 10, 6].map((y, floor) => (React.createElement("path", { key: y, d: `M8 ${y}h.01M12 ${y}h.01M16 ${y}h.01`, className: MOTION, style: {
                opacity: "calc(1 - var(--move) * 0.001)",
                ...DIM,
                transitionDelay: `calc(var(--move) * ${floor * 90}ms)`,
            } })))));
}

return BuildingIcon})(),
'icon-calendar':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// Down and back up, as multiples of the 0.001px the rings move. It needs no keyframes.
const DIP = "linear(0, 540, 900, 900, 660, 300, 1)";
function CalendarIcon({ state = "idle", size = 24, label, className, ...props }) {
    const booked = state === "booked";
    const rings = {
        transform: booked ? "translateY(0.001px)" : "translateY(0px)",
        ...(booked && { transitionTimingFunction: DIP }),
    };
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M8 2v3", className: MOTION, style: rings }),
        React.createElement("path", { d: "M16 2v3", className: MOTION, style: rings }),
        React.createElement("rect", { x: "3", y: "3", width: "18", height: "18", rx: "2" }),
        React.createElement("path", { d: "M3 9h18" }),
        React.createElement("path", { d: "m9 15 2 2 4-4", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: booked ? 1 : 0, strokeDashoffset: booked ? 0 : 1, transitionDelay: booked ? "40ms" : "0ms" } })));
}

return CalendarIcon})(),
'icon-camera':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const SNAP = {
    transitionDuration: "calc(var(--move) * 450ms)",
    transitionTimingFunction: "linear(0, -38, -102, -163, -205, -220, -208, -175, -129, -80, -38, -10, 1)",
};
function CameraIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" }),
        React.createElement("circle", { cx: "12", cy: "13", r: "3", className: MOTION, style: {
                transformOrigin: "12px 13px",
                transform: "scale(calc(1 + var(--move) * 0.001))",
                ...SNAP,
            } })));
}

return CameraIcon})(),
'icon-cart':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// Forward and back, as multiples of the 0.001px the cart moves. It needs no keyframes.
const ROLL = "linear(0, 209, 557, 889, 1117, 1200, 1136, 953, 701, 435, 205, 53, 1)";
function CartIcon({ state = "idle", size = 24, label, className, ...props }) {
    const added = state === "added";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("g", { className: MOTION, style: {
                transform: added ? "translateX(0.001px)" : "translateX(0px)",
                ...(added && { transitionDuration: "500ms", transitionTimingFunction: ROLL }),
            } },
            React.createElement("path", { d: "m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18" }),
            React.createElement("path", { d: "M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25" }),
            React.createElement("circle", { cx: "18", cy: "20", r: "2" }),
            React.createElement("circle", { cx: "8", cy: "20", r: "2" }),
            React.createElement("path", { d: "m10.75 9.5 1.75 1.75L16 7.75", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: added ? 1 : 0, strokeDashoffset: added ? 0 : 1, transitionDelay: added ? "120ms" : "0ms" } }))));
}

return CartIcon})(),
'icon-chart':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 500ms)",
    transitionTimingFunction: "linear(0, 96, 255, 407, 512, 550, 521, 437, 321, 199, 94, 24, 1)",
};
const SECOND = {
    transitionDuration: "calc(var(--move) * 500ms)",
    transitionTimingFunction: "linear(0, 78, 209, 333, 419, 450, 426, 358, 263, 163, 77, 20, 1)",
    transitionDelay: "calc(var(--move) * 80ms)",
};
const THIRD = {
    transitionDuration: "calc(var(--move) * 500ms)",
    transitionTimingFunction: "linear(0, 78, 209, 333, 419, 450, 426, 358, 263, 163, 77, 20, 1)",
    transitionDelay: "calc(var(--move) * 160ms)",
};
function ChartIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M3 3v16a2 2 0 0 0 2 2h16" }),
        React.createElement("path", { d: "M8 17v-3", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }),
        React.createElement("path", { d: "M13 17V5", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...SECOND } }),
        React.createElement("path", { d: "M18 17V9", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...THIRD } })));
}

return ChartIcon})(),
'icon-checkbox':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function CheckboxIcon({ state = "unchecked", size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("rect", { x: "3", y: "3", width: "18", height: "18", rx: "2" }),
        React.createElement("path", { d: "m8 12 2.5 2.5L16 9", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: state === "checked" ? 1 : 0, strokeDashoffset: state === "checked" ? 0 : 1 } }),
        React.createElement("path", { d: "M8 12h8", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: state === "mixed" ? 1 : 0, strokeDashoffset: state === "mixed" ? 0 : 1 } })));
}

return CheckboxIcon})(),
'icon-checks':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function ChecksIcon({ state = "sent", size = 24, label, className, ...props }) {
    const delivered = state === "delivered";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M18 6 7 17l-5-5", className: MOTION, style: { transform: delivered ? "translateX(0px)" : "translateX(2px)" } }),
        React.createElement("path", { d: "m13 16 1.5 1.5L22 10", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: delivered ? 1 : 0, strokeDashoffset: delivered ? 0 : 1, transitionDelay: delivered ? "40ms" : "0ms" } })));
}

return ChecksIcon})(),
'icon-chevron':(()=>{// Shape from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// Each direction is a turn of the whole icon plus the way its two arms fold.
const POSES = {
    down: { turn: 0, fold: 0 },
    up: { turn: 0, fold: 90 },
    right: { turn: -90, fold: 0 },
    left: { turn: -90, fold: 90 },
};
function ChevronIcon({ direction = "down", size = 24, label, className, ...props }) {
    const { turn, fold } = POSES[direction];
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-direction": direction, className: cn("overflow-visible", className), ...props },
        React.createElement("g", { className: MOTION, style: { transformOrigin: "12px 12px", transform: `rotate(${turn}deg)` } },
            React.createElement("path", { d: "m6 9 6 6", className: MOTION, style: { transformOrigin: "9px 12px", transform: `rotate(${-fold}deg)` } }),
            React.createElement("path", { d: "m12 15 6-6", className: MOTION, style: { transformOrigin: "15px 12px", transform: `rotate(${fold}deg)` } }))));
}

return ChevronIcon})(),
'icon-clock':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[800ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function ClockIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("circle", { cx: "12", cy: "12", r: "10" }),
        React.createElement("path", { d: "M12 12V6", className: MOTION, style: { transformOrigin: "12px 12px", transform: "rotate(calc(var(--move) * 360deg))" } }),
        React.createElement("path", { d: "m12 12 4 2", className: MOTION, style: { transformOrigin: "12px 12px", transform: "rotate(calc(var(--move) * 30deg))" } })));
}

return ClockIcon})(),
'icon-cloud':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function CloudIcon({ state = "idle", size = 24, label, className, ...props }) {
    const syncing = state === "syncing";
    const synced = state === "synced";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" }),
        React.createElement("g", { className: MOTION, style: { opacity: syncing ? 1 : 0 } },
            React.createElement("path", { d: "M14.5 13.5a3 3 0 1 1-2.073-2.853", className: "animate-spin motion-reduce:animate-pulse", style: { transformOrigin: "11.5px 13.5px", animationPlayState: syncing ? "running" : "paused" } })),
        React.createElement("path", { d: "m8.5 13.5 2 2 4-4", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: synced ? 1 : 0, strokeDashoffset: synced ? 0 : 1, transitionDelay: synced ? "80ms" : "0ms" } })));
}

return CloudIcon})(),
'icon-code':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 78, 209, 333, 419, 450, 426, 358, 263, 163, 77, 20, 1)",
};
function CodeIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "m18 16 4-4-4-4", className: MOTION, style: { transform: "translateX(calc(var(--move) * 0.8px))" } }),
        React.createElement("path", { d: "m6 8-4 4 4 4", className: MOTION, style: { transform: "translateX(calc(var(--move) * -0.8px))" } }),
        React.createElement("path", { d: "m9.5 20 5-16", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } })));
}

return CodeIcon})(),
'icon-copy':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function CopyIcon({ state = "idle", size = 24, label, className, ...props }) {
    const copied = state === "copied";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("rect", { x: "8", y: "8", width: "14", height: "14", rx: "2", className: MOTION, style: { opacity: copied ? 0 : 1, transform: copied ? "translate(-3px, -3px)" : "translate(0px, 0px)" } }),
        React.createElement("path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", className: MOTION, style: { opacity: copied ? 0 : 1, transform: copied ? "translate(3px, 3px)" : "translate(0px, 0px)" } }),
        React.createElement("path", { d: "m4 12 5 5L20 6", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: copied ? 1 : 0, strokeDashoffset: copied ? 0 : 1, transitionDelay: copied ? "60ms" : "0ms" } })));
}

return CopyIcon})(),
'icon-credit-card':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 78, 209, 333, 419, 450, 426, 358, 263, 163, 77, 20, 1)",
};
const LATER = {
    transitionDuration: "calc(var(--move) * 500ms)",
    transitionTimingFunction: "linear(0, 96, 255, 407, 512, 550, 521, 437, 321, 199, 94, 24, 1)",
    transitionDelay: "calc(var(--move) * 120ms)",
};
function CreditCardIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("rect", { x: "2", y: "5", width: "20", height: "14", rx: "2" }),
        React.createElement("path", { d: "M2 10h20", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }),
        React.createElement("path", { d: "M6 14h2", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...LATER } })));
}

return CreditCardIcon})(),
'icon-cursor':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 500ms)",
    transitionTimingFunction: "linear(0, 96, 255, 407, 512, 550, 521, 437, 321, 199, 94, 24, 1)",
};
const PRESS = {
    transitionDuration: "calc(var(--move) * 450ms)",
    transitionTimingFunction: "linear(0, -16, -42, -67, -84, -90, -85, -72, -53, -33, -15, -4, 1)",
};
function CursorIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "m12 6 2-1.9", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }),
        React.createElement("path", { d: "m5.1 8-2.9-.8", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }),
        React.createElement("path", { d: "m6 12-1.9 2", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }),
        React.createElement("path", { d: "M8 5.1l-.8-2.9", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }),
        React.createElement("path", { d: "M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z", className: MOTION, style: {
                transformOrigin: "9px 9px",
                transform: "scale(calc(1 + var(--move) * 0.001))",
                ...PRESS,
            } })));
}

return CursorIcon})(),
'icon-database':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const DROP = {
    transitionDuration: "calc(var(--move) * 500ms)",
    transitionTimingFunction: "linear(0, -209, -557, -889, -1117, -1200, -1136, -953, -701, -435, -205, -53, 1)",
};
function DatabaseIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("ellipse", { cx: "12", cy: "5", rx: "9", ry: "3" }),
        React.createElement("path", { d: "M3 5v14a9 3 0 0 0 18 0V5" }),
        React.createElement("path", { d: "M3 12a9 3 0 0 0 18 0", className: MOTION, style: {
                transform: "translateY(calc(var(--move) * -0.001px))",
                ...DROP,
            } })));
}

return DatabaseIcon})(),
'icon-download':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function DownloadIcon({ state = "idle", size = 24, label, className, ...props }) {
    const loading = state === "loading";
    const done = state === "done";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("g", { className: MOTION, style: { opacity: state === "idle" ? 1 : 0, transform: state === "idle" ? "translateY(0px)" : "translateY(3px)" } },
            React.createElement("path", { d: "M12 15V3" }),
            React.createElement("path", { d: "m7 10 5 5 5-5" })),
        React.createElement("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", className: MOTION, style: { opacity: loading ? 0 : 1 } }),
        React.createElement("g", { className: MOTION, style: { opacity: loading ? 1 : 0 } },
            React.createElement("path", { d: "M21 12a9 9 0 1 1-6.219-8.56", className: "animate-spin motion-reduce:animate-pulse", style: { transformOrigin: "12px 12px", animationPlayState: loading ? "running" : "paused" } })),
        React.createElement("path", { d: "m7 10 4 4 7-8", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: done ? 1 : 0, strokeDashoffset: done ? 0 : 1, transitionDelay: done ? "80ms" : "0ms" } })));
}

return DownloadIcon})(),
'icon-edit':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 104, 278, 444, 558, 600, 568, 477, 351, 217, 103, 26, 1)",
};
const SCRIBBLE = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 19, 30, 32, 25, 13, 0, -11, -16, -16, -12, -6, 0, 4, 5, 4, 2, 0, 1)",
};
function EditIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M13 21h8", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }),
        React.createElement("g", { className: MOTION, style: { transformOrigin: "4px 20px", transform: "rotate(calc(var(--move) * 0.1deg))", ...SCRIBBLE } },
            React.createElement("path", { d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }),
            React.createElement("path", { d: "m15 5 4 4" }))));
}

return EditIcon})(),
'icon-expand':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function ExpandIcon({ state = "expand", size = 24, label, className, ...props }) {
    const collapse = state === "collapse";
    const turn = (degrees) => `rotate(${collapse ? degrees : 0}deg)`;
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "m21 3-7 7" }),
        React.createElement("path", { d: "m3 21 7-7" }),
        React.createElement("g", { className: MOTION, style: { transform: collapse ? "translate(-7px, 7px)" : "translate(0px, 0px)" } },
            React.createElement("path", { d: "M15 3h6", className: MOTION, style: { transformOrigin: "21px 3px", transform: turn(90) } }),
            React.createElement("path", { d: "M21 3v6", className: MOTION, style: { transformOrigin: "21px 3px", transform: turn(-90) } })),
        React.createElement("g", { className: MOTION, style: { transform: collapse ? "translate(7px, -7px)" : "translate(0px, 0px)" } },
            React.createElement("path", { d: "M9 21H3", className: MOTION, style: { transformOrigin: "3px 21px", transform: turn(90) } }),
            React.createElement("path", { d: "M3 21v-6", className: MOTION, style: { transformOrigin: "3px 21px", transform: turn(-90) } }))));
}

return ExpandIcon})(),
'icon-external-link':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function ExternalLinkIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" }),
        React.createElement("g", { className: MOTION, style: { transform: "translate(calc(var(--move) * 1.2px), calc(var(--move) * -1.2px))" } },
            React.createElement("path", { d: "M15 3h6v6" }),
            React.createElement("path", { d: "M10 14 21 3" }))));
}

return ExternalLinkIcon})(),
'icon-eye':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function EyeIcon({ state = "visible", size = 24, label, className, ...props }) {
    const hidden = state === "hidden";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("g", { style: { visibility: hidden ? "visible" : "hidden", transition: hidden ? "none" : "visibility 0s linear 250ms" } },
            React.createElement("path", { d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" }),
            React.createElement("path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242" }),
            React.createElement("path", { d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" })),
        React.createElement("g", { className: MOTION, style: { opacity: hidden ? 0 : 1 } },
            React.createElement("path", { d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" }),
            React.createElement("circle", { cx: "12", cy: "12", r: "3" })),
        React.createElement("path", { d: "m2 2 20 20", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: hidden ? 1 : 0, strokeDashoffset: hidden ? 0 : 1 } })));
}

return EyeIcon})(),
'icon-file':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function FileIcon({ state = "text", size = 24, label, className, ...props }) {
    const line = (d, when) => (React.createElement("path", { d: d, pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: state === when ? 1 : 0, strokeDashoffset: state === when ? 0 : 1 } }));
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" }),
        React.createElement("path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }),
        line("M8 9h2", "text"),
        line("M8 13h8", "text"),
        line("M8 17h8", "text"),
        line("M9 15h6", "add"),
        line("M12 12v6", "add"),
        line("m9 15 2 2 4-4", "done")));
}

return FileIcon})(),
'icon-filter':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const FUNNEL = "M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z";
function FilterIcon({ state = "off", size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: FUNNEL }),
        React.createElement("path", { d: FUNNEL, fill: "currentColor", stroke: "none", className: MOTION, style: { transformOrigin: "12px 3px", transform: state === "active" ? "scaleY(1)" : "scaleY(0)" } })));
}

return FilterIcon})(),
'icon-flag':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const WAVE = {
    transitionDuration: "calc(var(--move) * 850ms)",
    transitionTimingFunction: "linear(0, 28, 45, 47, 37, 20, 0, -16, -24, -24, -18, -9, 0, 6, 7, 6, 3, 1, 1)",
};
function FlagIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M4 22V4a1 1 0 0 1 .4-.8" }),
        React.createElement("path", { d: "M4.4 3.2A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528", className: MOTION, style: {
                transformOrigin: "4px 9px",
                transform: "skewY(calc(var(--move) * 0.1deg))",
                ...WAVE,
            } })));
}

return FlagIcon})(),
'icon-flask':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const SLOSH = {
    transitionDuration: "calc(var(--move) * 850ms)",
    transitionTimingFunction: "linear(0, 28, 45, 47, 37, 20, 0, -16, -24, -24, -18, -9, 0, 6, 7, 6, 3, 1, 1)",
};
function FlaskIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" }),
        React.createElement("path", { d: "M8.5 2h7" }),
        React.createElement("path", { d: "M6.453 15h11.094", className: MOTION, style: {
                transformOrigin: "12px 15px",
                transform: "rotate(calc(var(--move) * 0.1deg))",
                ...SLOSH,
            } })));
}

return FlaskIcon})(),
'icon-fold':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function FoldIcon({ state = "folded", size = 24, label, className, ...props }) {
    // Each arm turns around its own middle, so both chevrons pass through a flat line.
    const arm = (d, transformOrigin, degrees) => (React.createElement("path", { d: d, className: MOTION, style: { transformOrigin, transform: `rotate(${state === "unfolded" ? degrees : 0}deg)` } }));
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        arm("m7 9 5-5", "9.5px 6.5px", 90),
        arm("m12 4 5 5", "14.5px 6.5px", -90),
        arm("m7 15 5 5", "9.5px 17.5px", -90),
        arm("m12 20 5-5", "14.5px 17.5px", 90)));
}

return FoldIcon})(),
'icon-folder':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function FolderIcon({ state = "closed", size = 24, label, className, ...props }) {
    const open = state === "open";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M4 20a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18", style: { visibility: open ? "visible" : "hidden", transition: open ? "none" : "visibility 0s linear 250ms" } }),
        React.createElement("path", { d: "M18 6a2 2 0 0 1 2 2v2", className: MOTION, style: { opacity: open ? 1 : 0 } }),
        React.createElement("path", { d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z", className: MOTION, style: { opacity: open ? 0 : 1 } }),
        React.createElement("path", { d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4", className: MOTION, style: {
                transformOrigin: "12px 20px",
                opacity: open ? 1 : 0,
                transform: open ? "skewX(0deg) scaleY(1)" : "skewX(18deg) scaleY(1.35)",
            } })));
}

return FolderIcon})(),
'icon-gauge':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function GaugeIcon({ state = "low", size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M3.34 19a10 10 0 1 1 17.32 0" }),
        React.createElement("path", { d: "m12 14 4-4", className: MOTION, style: {
                transformOrigin: "12px 14px",
                transform: `rotate(${{ low: -90, medium: -45, high: 0 }[state]}deg)`,
                // Overshoots a little, like a real needle.
                transitionDuration: "400ms",
                transitionTimingFunction: "cubic-bezier(0.34, 1.15, 0.64, 1)",
            } })));
}

return GaugeIcon})(),
'icon-gift':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const JUMP = {
    transitionDuration: "calc(var(--move) * 500ms)",
    transitionTimingFunction: "linear(0, 244, 649, 1037, 1303, 1400, 1325, 1112, 818, 507, 239, 62, 1)",
};
function GiftIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M12 11v10" }),
        React.createElement("path", { d: "M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" }),
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "12px 9px",
                transform: "translateY(calc(var(--move) * -0.001px)) rotate(calc(var(--move) * 0.003deg))",
                ...JUMP,
            } },
            React.createElement("rect", { x: "3", y: "7", width: "18", height: "4", rx: "1" }),
            React.createElement("path", { d: "M12 7v4" }),
            React.createElement("path", { d: "M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5" }))));
}

return GiftIcon})(),
'icon-git-branch':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 78, 209, 333, 419, 450, 426, 358, 263, 163, 77, 20, 1)",
};
const POP = {
    transitionDuration: "calc(var(--move) * 450ms)",
    transitionTimingFunction: "linear(0, -31, -83, -133, -168, -180, -170, -143, -105, -65, -31, -8, 1)",
    transitionDelay: "calc(var(--move) * 100ms)",
};
function GitBranchIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M6 3v12" }),
        React.createElement("circle", { cx: "6", cy: "18", r: "3" }),
        React.createElement("path", { d: "M6 15a9 9 0 0 1 9-9", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }),
        React.createElement("circle", { cx: "18", cy: "6", r: "3", className: MOTION, style: { transformOrigin: "18px 6px", transform: "scale(calc(1 + var(--move) * 0.001))", ...POP } })));
}

return GitBranchIcon})(),
'icon-globe':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[700ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function GlobeIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("circle", { cx: "12", cy: "12", r: "10" }),
        React.createElement("path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20", className: MOTION, style: { transformOrigin: "12px 12px", transform: "scaleX(calc(1 - var(--move) * 2))" } }),
        React.createElement("path", { d: "M2 12h20" })));
}

return GlobeIcon})(),
'icon-grip':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const DOTS = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [1, -1],
    [1, 0],
    [1, 1],
];
function GripIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props }, DOTS.map(([x, y]) => (React.createElement("circle", { key: `${x} ${y}`, cx: 12 + x * 3, cy: 12 + y * 7, r: "1", fill: "currentColor", className: MOTION, style: { transform: `translate(calc(var(--move) * ${x * 0.5}px), calc(var(--move) * ${y}px))` } })))));
}

return GripIcon})(),
'icon-heart':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const HEART = "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5";
function HeartIcon({ state = "off", size = 24, label, className, ...props }) {
    const liked = state === "liked";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: HEART, style: { visibility: liked ? "hidden" : "visible", transition: liked ? "visibility 0s linear 350ms" : "none" } }),
        React.createElement("path", { d: HEART, fill: "currentColor", className: MOTION, style: {
                transformOrigin: "12px 12px",
                opacity: liked ? 1 : 0,
                transform: liked ? "scale(1)" : "scale(0.75)",
                // Past 1 and back, so it lands with a small bounce.
                ...(liked && { transitionDuration: "350ms", transitionTimingFunction: "cubic-bezier(0.34, 1.25, 0.64, 1)" }),
            } })));
}

return HeartIcon})(),
'icon-help':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 78, 209, 333, 419, 450, 426, 358, 263, 163, 77, 20, 1)",
};
const LAND = {
    transitionDuration: "calc(var(--move) * 450ms)",
    transitionTimingFunction: "linear(0, 122, 325, 518, 652, 700, 662, 556, 409, 254, 120, 31, 1)",
    transitionDelay: "calc(var(--move) * 200ms)",
};
function HelpIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("circle", { cx: "12", cy: "12", r: "10" }),
        React.createElement("path", { d: "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }),
        React.createElement("path", { d: "M12 17h.01", strokeWidth: 2, className: MOTION, style: {
                transform: "translateY(calc(var(--move) * -0.001px))",
                ...LAND,
            } })));
}

return HelpIcon})(),
'icon-history':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[800ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function HistoryIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }),
        React.createElement("path", { d: "M3 3v5h5" }),
        React.createElement("path", { d: "M12 12V7", className: MOTION, style: {
                transformOrigin: "12px 12px",
                transform: "rotate(calc(var(--move) * -360deg))",
            } }),
        React.createElement("path", { d: "m12 12 4 2", className: MOTION, style: {
                transformOrigin: "12px 12px",
                transform: "rotate(calc(var(--move) * -30deg))",
            } })));
}

return HistoryIcon})(),
'icon-home':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 78, 209, 333, 419, 450, 426, 358, 263, 163, 77, 20, 1)",
};
function HomeIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }),
        React.createElement("path", { d: "M9 21v-8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v8", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } })));
}

return HomeIcon})(),
'icon-hourglass':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[700ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function HourglassIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "12px 12px",
                transform: "rotate(calc(var(--move) * 180deg))",
            } },
            React.createElement("path", { d: "M5 22h14" }),
            React.createElement("path", { d: "M5 2h14" }),
            React.createElement("path", { d: "M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" }),
            React.createElement("path", { d: "M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" }))));
}

return HourglassIcon})(),
'icon-image':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const RISE = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 104, 278, 444, 558, 600, 568, 477, 351, 217, 103, 26, 1)",
};
function ImageIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("rect", { x: "3", y: "3", width: "18", height: "18", rx: "2" }),
        React.createElement("circle", { cx: "9", cy: "9", r: "2", className: MOTION, style: {
                opacity: "calc(1 - var(--move) * 0.001)",
                transform: "translateY(calc(var(--move) * 0.003px))",
                ...RISE,
            } }),
        React.createElement("path", { d: "M6 21l9.086-9.086a2 2 0 0 1 2.828 0L21 15" })));
}

return ImageIcon})(),
'icon-inbox':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function InboxIcon({ state = "empty", size = 24, label, className, ...props }) {
    const full = state === "full";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M22 12h-6l-2 3h-4l-2-3H2" }),
        React.createElement("path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" }),
        React.createElement("path", { d: "M9 8h6", className: MOTION, style: { opacity: full ? 1 : 0, transform: full ? "translateY(0px)" : "translateY(-2px)" } })));
}

return InboxIcon})(),
'icon-info':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const HOP = {
    transitionDuration: "calc(var(--move) * 450ms)",
    transitionTimingFunction: "linear(0, 174, 464, 741, 931, 1000, 946, 795, 584, 362, 171, 44, 1)",
};
function InfoIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("circle", { cx: "12", cy: "12", r: "10" }),
        React.createElement("path", { d: "M12 16v-4" }),
        React.createElement("path", { d: "M12 8h.01", strokeWidth: 2, className: MOTION, style: {
                transform: "translateY(calc(var(--move) * -0.001px))",
                ...HOP,
            } })));
}

return InfoIcon})(),
'icon-key':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const TURN = {
    transitionDuration: "calc(var(--move) * 550ms)",
    transitionTimingFunction: "linear(0, -21, -56, -89, -112, -120, -114, -95, -70, -43, -21, -5, 1)",
};
function KeyIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "15.5px 7.5px",
                transform: "rotate(calc(var(--move) * 0.1deg))",
                ...TURN,
            } },
            React.createElement("path", { d: "m2 21 9.6-9.6" }),
            React.createElement("path", { d: "m7.5 15.5 2.3 2.3a1 1 0 0 1 0 1.4l-2.1 2.1a1 1 0 0 1-1.4 0L4 19" }),
            React.createElement("circle", { cx: "15.5", cy: "7.5", r: "5.5" }))));
}

return KeyIcon})(),
'icon-layers':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function LayersIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z", className: MOTION, style: { transform: "translateY(calc(var(--move) * -1px))" } }),
        React.createElement("path", { d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" }),
        React.createElement("path", { d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17", className: MOTION, style: { transform: "translateY(calc(var(--move) * 1px))" } })));
}

return LayersIcon})(),
'icon-layout':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function LayoutIcon({ state = "grid", size = 24, label, className, ...props }) {
    const list = state === "list";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("rect", { x: "3", y: "3", width: "7", height: "7", rx: "1" }),
        React.createElement("rect", { x: "3", y: "14", width: "7", height: "7", rx: "1" }),
        [3, 14].map((y) => (React.createElement(React.Fragment, { key: y },
            React.createElement("rect", { x: "14", y: y, width: "7", height: "7", rx: "1", className: MOTION, style: { opacity: list ? 0 : 1 } }),
            [1, -1].map((shift) => (React.createElement("path", { key: shift, d: `M14 ${shift === 1 ? y : y + 7}h7`, className: MOTION, style: { opacity: list ? 1 : 0, transform: `translateY(${list ? shift : 0}px)` } }))))))));
}

return LayoutIcon})(),
'icon-life-buoy':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const TURN = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 35, 93, 148, 186, 200, 189, 159, 117, 72, 34, 9, 1)",
};
function LifeBuoyIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("circle", { cx: "12", cy: "12", r: "10" }),
        React.createElement("circle", { cx: "12", cy: "12", r: "4" }),
        React.createElement("path", { d: "m4.93 4.93 4.24 4.24M14.83 9.17l4.24-4.24M14.83 14.83l4.24 4.24M9.17 14.83l-4.24 4.24", className: MOTION, style: {
                transformOrigin: "12px 12px",
                transform: "rotate(calc(var(--move) * 0.1deg))",
                ...TURN,
            } })));
}

return LifeBuoyIcon})(),
'icon-lightbulb':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const GLASS = "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5";
function LightbulbIcon({ state = "off", size = 24, label, className, ...props }) {
    const on = state === "on";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: GLASS }),
        React.createElement("path", { d: GLASS, fill: "currentColor", stroke: "none", className: MOTION, style: { opacity: on ? 0.3 : 0 } }),
        React.createElement("path", { d: "M9 18h6" }),
        React.createElement("path", { d: "M10 22h4" }),
        ["M3 8H2", "M21 8h1", "m4.5 3.5-.9-.6", "m19.5 3.5.9-.6"].map((d) => (React.createElement("path", { key: d, d: d, pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: on ? 1 : 0, strokeDashoffset: on ? 0 : 1, transitionDelay: on ? "60ms" : "0ms" } })))));
}

return LightbulbIcon})(),
'icon-link':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function LinkIcon({ state = "linked", size = 24, label, className, ...props }) {
    const unlinked = state === "unlinked";
    // Each link lets go by pulling in the end that hooks through the other.
    const half = (d) => (React.createElement("path", { d: d, pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: unlinked ? -0.34 : 0 } }));
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        half("M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"),
        half("M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"),
        ["M8 5V2", "M5 8H2", "M16 19v3", "M19 16h3"].map((d) => (React.createElement("path", { key: d, d: d, pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: unlinked ? 1 : 0, strokeDashoffset: unlinked ? 0 : 1 } })))));
}

return LinkIcon})(),
'icon-list-checks':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 500ms)",
    transitionTimingFunction: "linear(0, 96, 255, 407, 512, 550, 521, 437, 321, 199, 94, 24, 1)",
};
const LATER = {
    transitionDuration: "calc(var(--move) * 500ms)",
    transitionTimingFunction: "linear(0, 96, 255, 407, 512, 550, 521, 437, 321, 199, 94, 24, 1)",
    transitionDelay: "calc(var(--move) * 120ms)",
};
function ListChecksIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M13 5h8" }),
        React.createElement("path", { d: "M13 12h8" }),
        React.createElement("path", { d: "M13 19h8" }),
        React.createElement("path", { d: "m3 7 2 2 4-4", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }),
        React.createElement("path", { d: "m3 17 2 2 4-4", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...LATER } })));
}

return ListChecksIcon})(),
'icon-lock':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function LockIcon({ state = "locked", size = 24, label, className, ...props }) {
    const unlocked = state === "unlocked";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("rect", { x: "3", y: "11", width: "18", height: "11", rx: "2" }),
        React.createElement("path", { d: "M7 11V7a5 5 0 0 1 10 0v4", pathLength: 1, strokeDasharray: 1, className: MOTION, style: {
                transform: unlocked ? "translateY(-1px)" : "translateY(0px)",
                strokeDashoffset: unlocked ? 0.21 : 0,
            } })));
}

return LockIcon})(),
'icon-log-in':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function LogInIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" }),
        React.createElement("g", { className: MOTION, style: { transform: "translateX(calc(var(--move) * 1.5px))" } },
            React.createElement("path", { d: "m10 17 5-5-5-5" }),
            React.createElement("path", { d: "M15 12H3" }))));
}

return LogInIcon})(),
'icon-log-out':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function LogOutIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" }),
        React.createElement("g", { className: MOTION, style: { transform: "translateX(calc(var(--move) * 1.5px))" } },
            React.createElement("path", { d: "m16 17 5-5-5-5" }),
            React.createElement("path", { d: "M21 12H9" }))));
}

return LogOutIcon})(),
'icon-mail':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function MailIcon({ state = "closed", size = 24, label, className, ...props }) {
    const open = state === "open";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M2 10v8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-8" }),
        React.createElement("path", { d: "M2 10V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4", className: MOTION, style: { transformOrigin: "12px 10px", opacity: open ? 0 : 1, transform: open ? "scaleY(0.5)" : "scaleY(1)" } }),
        React.createElement("path", { d: "M2 10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6A2 2 0 0 1 22 10", className: MOTION, style: { transformOrigin: "12px 10px", opacity: open ? 1 : 0, transform: open ? "scaleY(1)" : "scaleY(0.3)" } }),
        React.createElement("path", { d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7", className: MOTION, style: { transform: open ? "translateY(3px)" : "translateY(0px)" } })));
}

return MailIcon})(),
'icon-map-pin':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const HOP = {
    transitionDuration: "calc(var(--move) * 550ms)",
    transitionTimingFunction: "linear(0, 261, 696, 1111, 1396, 1500, 1420, 1192, 877, 543, 257, 66, 1)",
};
function MapPinIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("g", { className: MOTION, style: { transform: "translateY(calc(var(--move) * -0.001px))", ...HOP } },
            React.createElement("path", { d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" }),
            React.createElement("circle", { cx: "12", cy: "10", r: "3" }))));
}

return MapPinIcon})(),
'icon-menu':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function MenuIcon({ state = "menu", size = 24, label, className, ...props }) {
    const close = state === "close";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M4 5h16", className: MOTION, style: {
                transformOrigin: "12px 5px",
                transform: close ? "translateY(7px) rotate(45deg)" : "translateY(0px) rotate(0deg)",
            } }),
        React.createElement("path", { d: "M4 12h16", className: MOTION, style: { transformOrigin: "12px 12px", opacity: close ? 0 : 1, transform: close ? "scaleX(0)" : "scaleX(1)" } }),
        React.createElement("path", { d: "M4 19h16", className: MOTION, style: {
                transformOrigin: "12px 19px",
                transform: close ? "translateY(-7px) rotate(-45deg)" : "translateY(0px) rotate(0deg)",
            } })));
}

return MenuIcon})(),
'icon-message':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function MessageIcon({ state = "idle", size = 24, label, className, ...props }) {
    const unread = state === "unread";
    const typing = state === "typing";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M22 9v8a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: unread ? 0.17 : 0 } }),
        React.createElement("circle", { cx: "20", cy: "4.5", r: "3", fill: "currentColor", stroke: "none", className: MOTION, style: { transformOrigin: "20px 4.5px", opacity: unread ? 1 : 0, transform: unread ? "scale(1)" : "scale(0)" } }),
        [8, 12, 16].map((x, index) => (React.createElement("g", { key: x, className: MOTION, style: { opacity: typing ? 1 : 0 } },
            React.createElement("path", { d: `M${x} 11h.01`, strokeWidth: 2, className: "animate-pulse", style: {
                    animationDuration: "1.2s",
                    animationDelay: `${index * 200}ms`,
                    animationPlayState: typing ? "running" : "paused",
                } }))))));
}

return MessageIcon})(),
'icon-mic':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function MicIcon({ state = "on", size = 24, label, className, ...props }) {
    const muted = state === "muted";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M12 19v3" }),
        React.createElement("g", { style: { visibility: muted ? "visible" : "hidden", transition: muted ? "none" : "visibility 0s linear 250ms" } },
            React.createElement("path", { d: "M15 9.34V5a3 3 0 0 0-5.68-1.33" }),
            React.createElement("path", { d: "M16.95 16.95A7 7 0 0 1 5 12v-2" }),
            React.createElement("path", { d: "M18.89 13.23A7 7 0 0 0 19 12v-2" }),
            React.createElement("path", { d: "M9 9v3a3 3 0 0 0 5.12 2.12" })),
        React.createElement("g", { className: MOTION, style: { opacity: muted ? 0 : 1 } },
            React.createElement("path", { d: "M19 10v2a7 7 0 0 1-14 0v-2" }),
            React.createElement("rect", { x: "9", y: "2", width: "6", height: "13", rx: "3" })),
        React.createElement("path", { d: "m2 2 20 20", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: muted ? 1 : 0, strokeDashoffset: muted ? 0 : 1 } })));
}

return MicIcon})(),
'icon-more':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const HOP = {
    transitionDuration: "calc(var(--move) * 450ms)",
    transitionTimingFunction: "linear(0, -78, -209, -333, -419, -450, -426, -358, -263, -163, -77, -20, 1)",
};
function MoreIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props }, [5, 12, 19].map((cx, index) => (React.createElement("circle", { key: cx, cx: cx, cy: "12", r: "1", fill: "currentColor", className: MOTION, style: {
            transform: "translateY(calc(var(--move) * 0.004px))",
            ...HOP,
            transitionDelay: `calc(var(--move) * ${index * 70}ms)`,
        } })))));
}

return MoreIcon})(),
'icon-package':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 78, 209, 333, 419, 450, 426, 358, 263, 163, 77, 20, 1)",
};
const HOP = {
    transitionDuration: "calc(var(--move) * 550ms)",
    transitionTimingFunction: "linear(0, 139, 371, 592, 745, 800, 757, 636, 468, 290, 137, 35, 1)",
};
function PackageIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("g", { className: MOTION, style: { transform: "translateY(calc(var(--move) * -0.001px))", ...HOP } },
            React.createElement("path", { d: "M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" }),
            React.createElement("path", { d: "M12 22V12" }),
            React.createElement("path", { d: "M3.29 7 12 12l8.71-5" }),
            React.createElement("path", { d: "m7.5 4.27 9 5.15", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }))));
}

return PackageIcon})(),
'icon-palette':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const DABS = [
    [6.5, 12.5],
    [8.5, 7.5],
    [13.5, 6.5],
    [17.5, 10.5],
];
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const SWELL = {
    transitionDuration: "calc(var(--move) * 450ms)",
    transitionTimingFunction: "linear(0, 61, 162, 259, 326, 350, 331, 278, 205, 127, 60, 15, 1)",
};
function PaletteIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" }),
        DABS.map(([cx, cy], index) => (React.createElement("circle", { key: cx, cx: cx, cy: cy, r: ".5", fill: "currentColor", className: MOTION, style: {
                transformOrigin: `${cx}px ${cy}px`,
                transform: "scale(calc(1 + var(--move) * 0.001))",
                ...SWELL,
                transitionDelay: `calc(var(--move) * ${index * 80}ms)`,
            } })))));
}

return PaletteIcon})(),
'icon-paperclip':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const SLIDE = {
    transitionDuration: "calc(var(--move) * 550ms)",
    transitionTimingFunction: "linear(0, 174, 464, 741, 931, 1000, 946, 795, 584, 362, 171, 44, 1)",
};
function PaperclipIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551", className: MOTION, style: {
                transform: "translate(calc(var(--move) * 0.001px), calc(var(--move) * -0.001px))",
                ...SLIDE,
            } })));
}

return PaperclipIcon})(),
'icon-paw':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const TOES = [
    [11, 4],
    [18, 8],
    [20, 16],
];
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const PRESS = {
    transitionDuration: "calc(var(--move) * 450ms)",
    transitionTimingFunction: "linear(0, -28, -74, -118, -149, -160, -151, -127, -94, -58, -27, -7, 1)",
};
function PawIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" }),
        TOES.map(([cx, cy], index) => (React.createElement("circle", { key: cx, cx: cx, cy: cy, r: "2", className: MOTION, style: {
                transformOrigin: `${cx}px ${cy}px`,
                transform: "scale(calc(1 + var(--move) * 0.001))",
                ...PRESS,
                transitionDelay: `calc(var(--move) * ${index * 90}ms)`,
            } })))));
}

return PawIcon})(),
'icon-phone':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// A quick shake that settles, as multiples of the 0.1deg the handset turns. It needs no keyframes.
const SHAKE = "linear(0, 42, 30, -25, -45, -20, 22, 38, 18, -18, -28, -10, 11, 17, 6, -6, -7, -2, 2, 1)";
function PhoneIcon({ state = "idle", size = 24, label, className, ...props }) {
    const ringing = state === "ringing";
    const wave = (d, delay) => (React.createElement("path", { d: d, className: MOTION, style: {
            transformOrigin: "9px 15px",
            opacity: ringing ? 1 : 0,
            transform: ringing ? "scale(1)" : "scale(0.8)",
            transitionDelay: ringing ? `${delay}ms` : "0ms",
        } }));
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384", className: MOTION, style: {
                transformOrigin: "12px 12px",
                // Laid flat the handset is wider than the icon, so it also shrinks a little.
                transform: `rotate(${{ idle: 0, ringing: 0.1, ended: 135 }[state]}deg) scale(${state === "ended" ? 0.88 : 1})`,
                ...(ringing && { transitionDuration: "700ms", transitionTimingFunction: SHAKE }),
            } }),
        wave("M13 6a5 5 0 0 1 5 5", 80),
        wave("M13 2a9 9 0 0 1 9 9", 160)));
}

return PhoneIcon})(),
'icon-pin':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function PinIcon({ state = "pinned", size = 24, label, className, ...props }) {
    const unpinned = state === "unpinned";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M12 17v5" }),
        React.createElement("g", { style: { visibility: unpinned ? "visible" : "hidden", transition: unpinned ? "none" : "visibility 0s linear 250ms" } },
            React.createElement("path", { d: "M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89" }),
            React.createElement("path", { d: "M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11" })),
        React.createElement("path", { d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z", className: MOTION, style: { opacity: unpinned ? 0 : 1 } }),
        React.createElement("path", { d: "m2 2 20 20", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: unpinned ? 1 : 0, strokeDashoffset: unpinned ? 0 : 1 } })));
}

return PinIcon})(),
'icon-play':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function PlayIcon({ state = "play", size = 24, label, className, ...props }) {
    const pause = state === "pause";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z", className: MOTION, style: { transformOrigin: "12px 12px", opacity: pause ? 0 : 1, transform: pause ? "scale(0.8)" : "scale(1)" } }),
        React.createElement("rect", { x: "5", y: "3", width: "5", height: "18", rx: "1", className: MOTION, style: {
                transformOrigin: "12px 12px",
                opacity: pause ? 1 : 0,
                transform: pause ? "translateX(0px) scaleY(1)" : "translateX(2px) scaleY(0.8)",
            } }),
        React.createElement("rect", { x: "14", y: "3", width: "5", height: "18", rx: "1", className: MOTION, style: {
                transformOrigin: "12px 12px",
                opacity: pause ? 1 : 0,
                transform: pause ? "translateX(0px) scaleY(1)" : "translateX(-2px) scaleY(0.8)",
            } })));
}

return PlayIcon})(),
'icon-plug':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function PlugIcon({ state = "connected", size = 24, label, className, ...props }) {
    const apart = state === "disconnected";
    const cable = (d) => (React.createElement("path", { d: d, pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: apart ? 0.5 : 0 } }));
    const pin = (d) => (React.createElement("path", { d: d, pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: apart ? 1 : 0, strokeDashoffset: apart ? 0 : 1 } }));
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        cable("m2 22 6-6"),
        cable("m22 2-6 6"),
        React.createElement("g", { className: MOTION, style: { transform: apart ? "translate(0px, 0px)" : "translate(3px, -3px)" } },
            React.createElement("path", { d: "M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z" }),
            pin("M7.5 13.5 10 11"),
            pin("M10.5 16.5 13 14")),
        React.createElement("g", { className: MOTION, style: { transform: apart ? "translate(0px, 0px)" : "translate(-3px, 3px)" } },
            React.createElement("path", { d: "m18 12 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0L12 6" }),
            React.createElement("path", { d: "m12 6 6 6", className: MOTION, style: { opacity: apart ? 1 : 0 } }))));
}

return PlugIcon})(),
'icon-plus':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function PlusIcon({ state = "plus", size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("g", { className: MOTION, style: { transformOrigin: "12px 12px", transform: state === "close" ? "rotate(45deg)" : "rotate(0deg)" } },
            React.createElement("path", { d: "M5 12h14" }),
            React.createElement("path", { d: "M12 5v14", className: MOTION, style: {
                    transformOrigin: "12px 12px",
                    opacity: state === "minus" ? 0 : 1,
                    transform: state === "minus" ? "rotate(90deg)" : "rotate(0deg)",
                } }))));
}

return PlusIcon})(),
'icon-printer':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const FEED = {
    transitionDuration: "calc(var(--move) * 750ms)",
    transitionTimingFunction: "linear(0, 609, 1624, 2592, 3258, 3500, 3312, 2781, 2046, 1268, 599, 154, 1)",
};
function PrinterIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" }),
        React.createElement("path", { d: "M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" }),
        React.createElement("path", { d: "M6 14h12" }),
        React.createElement("svg", { y: "14", width: "24", height: "10", viewBox: "0 14 24 10", overflow: "hidden" },
            React.createElement("path", { d: "M18 14v7a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-7", className: MOTION, style: {
                    transform: "translateY(calc(var(--move) * -0.001px))",
                    ...FEED,
                } }))));
}

return PrinterIcon})(),
'icon-pull-request':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function PullRequestIcon({ state = "open", size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("circle", { cx: "6", cy: "6", r: "3" }),
        React.createElement("circle", { cx: "18", cy: "18", r: "3" }),
        React.createElement("path", { d: "M6 9v12" }),
        React.createElement("path", { d: "M18 15V8a2 2 0 0 0-2-2h-3", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: state === "merged" ? 0 : 1, strokeDashoffset: { open: 0, merged: 1, closed: 0.74 }[state] } }),
        React.createElement("path", { d: "M6 9a9 9 0 0 0 9 9", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: state === "merged" ? 1 : 0, strokeDashoffset: state === "merged" ? 0 : 1, transitionDelay: state === "merged" ? "60ms" : "0ms" } }),
        React.createElement("path", { d: "m15.5 3.5 5 5", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: state === "closed" ? 1 : 0, strokeDashoffset: state === "closed" ? 0 : 1, transitionDelay: state === "closed" ? "60ms" : "0ms" } }),
        React.createElement("path", { d: "m20.5 3.5-5 5", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: state === "closed" ? 1 : 0, strokeDashoffset: state === "closed" ? 0 : 1, transitionDelay: state === "closed" ? "110ms" : "0ms" } })));
}

return PullRequestIcon})(),
'icon-refresh':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function RefreshIcon({ state = "idle", size = 24, label, className, ...props }) {
    const loading = state === "loading";
    const done = state === "done";
    const arrows = (React.createElement(React.Fragment, null,
        React.createElement("path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" }),
        React.createElement("path", { d: "M21 3v5h-5" }),
        React.createElement("path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" }),
        React.createElement("path", { d: "M8 16H3v5" })));
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "12px 12px",
                opacity: state === "idle" ? 1 : 0,
                transform: done ? "scale(0.8)" : "scale(1)",
            } }, arrows),
        React.createElement("g", { className: MOTION, style: { opacity: loading ? 1 : 0 } },
            React.createElement("g", { className: "animate-spin motion-reduce:animate-pulse", style: { transformOrigin: "12px 12px", animationPlayState: loading ? "running" : "paused" } }, arrows)),
        React.createElement("path", { d: "m4 12 5 5L20 6", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: done ? 1 : 0, strokeDashoffset: done ? 0 : 1, transitionDelay: done ? "80ms" : "0ms" } })));
}

return RefreshIcon})(),
'icon-repeat':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function RepeatIcon({ state = "all", size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("g", { className: MOTION, style: { opacity: state === "off" ? 0.4 : 1 } },
            React.createElement("path", { d: "m17 2 4 4-4 4" }),
            React.createElement("path", { d: "M3 11v-1a4 4 0 0 1 4-4h14" }),
            React.createElement("path", { d: "m7 22-4-4 4-4" }),
            React.createElement("path", { d: "M21 13v1a4 4 0 0 1-4 4H3" })),
        React.createElement("path", { d: "M11 10h1v4", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: state === "one" ? 1 : 0, strokeDashoffset: state === "one" ? 0 : 1 } })));
}

return RepeatIcon})(),
'icon-reset':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const WIND = {
    transitionDuration: "calc(var(--move) * 600ms)",
    transitionTimingFunction: "linear(0, 56, 148, 237, 298, 320, 303, 254, 187, 116, 55, 14, 1)",
};
function ResetIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "12px 12px",
                transform: "rotate(calc(var(--move) * -0.1deg))",
                ...WIND,
            } },
            React.createElement("path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }),
            React.createElement("path", { d: "M3 3v5h5" }))));
}

return ResetIcon})(),
'icon-rocket':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function RocketIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09", className: MOTION, style: { transformOrigin: "7px 17px", transform: "scale(calc(1 + var(--move) * 0.12))" } }),
        React.createElement("g", { className: MOTION, style: { transform: "translate(calc(var(--move) * 1.2px), calc(var(--move) * -1.2px))" } },
            React.createElement("path", { d: "M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" }),
            React.createElement("path", { d: "M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z" }),
            React.createElement("path", { d: "M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05" }))));
}

return RocketIcon})(),
'icon-save':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function SaveIcon({ state = "idle", size = 24, label, className, ...props }) {
    const saved = state === "saved";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" }),
        React.createElement("path", { d: "M7 3v4a1 1 0 0 0 1 1h7" }),
        React.createElement("path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", className: MOTION, style: {
                transformOrigin: "12px 21px",
                opacity: saved ? 0 : 1,
                transform: saved ? "scaleY(0.4)" : "scaleY(1)",
            } }),
        React.createElement("path", { d: "m9 14.5 2 2 4-4", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: saved ? 1 : 0, strokeDashoffset: saved ? 0 : 1, transitionDelay: saved ? "80ms" : "0ms" } })));
}

return SaveIcon})(),
'icon-scan':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const CORNERS = [
    ["M3 7V5a2 2 0 0 1 2-2h2", 1, 1],
    ["M17 3h2a2 2 0 0 1 2 2v2", -1, 1],
    ["M21 17v2a2 2 0 0 1-2 2h-2", -1, -1],
    ["M7 21H5a2 2 0 0 1-2-2v-2", 1, -1],
];
function ScanIcon({ state = "idle", size = 24, label, className, ...props }) {
    const scanning = state === "scanning";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        CORNERS.map(([d, x, y]) => (React.createElement("path", { key: d, d: d, className: MOTION, style: { transform: scanning ? `translate(${x}px, ${y}px)` : "translate(0px, 0px)" } }))),
        React.createElement("g", { className: MOTION, style: { opacity: scanning ? 1 : 0 } },
            React.createElement("path", { d: "M7 12h10", className: "animate-pulse", style: { animationDuration: "1.2s", animationPlayState: scanning ? "running" : "paused" } })),
        React.createElement("path", { d: "m8 12.5 2.75 2.75L16 9.5", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: state === "done" ? 1 : 0, strokeDashoffset: state === "done" ? 0 : 1, transitionDelay: state === "done" ? "60ms" : "0ms" } })));
}

return ScanIcon})(),
'icon-search':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset,stroke-dasharray] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function SearchIcon({ state = "search", size = 24, label, className, ...props }) {
    const close = state === "close";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("circle", { cx: "11", cy: "11", r: "8", className: MOTION, style: { transformOrigin: "12px 12px", opacity: close ? 0 : 1, transform: close ? "scale(0.3)" : "scale(1)" } }),
        React.createElement("path", { d: "M21 21 6 6", pathLength: 15, className: MOTION, style: { strokeDasharray: close ? "12 15" : "4.34 15", strokeDashoffset: close ? -3 : 0 } }),
        React.createElement("path", { d: "M18 6 6 18", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: close ? 1 : 0, strokeDashoffset: close ? 0 : 1, transitionDelay: close ? "60ms" : "0ms" } })));
}

return SearchIcon})(),
'icon-send':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function SendIcon({ state = "idle", size = 24, label, className, ...props }) {
    const sent = state === "sent";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "12px 12px",
                opacity: sent ? 0 : 1,
                transform: sent ? "translate(5px, -5px) scale(0.8)" : "translate(0px, 0px) scale(1)",
            } },
            React.createElement("path", { d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" }),
            React.createElement("path", { d: "m21.854 2.147-10.94 10.939" })),
        React.createElement("path", { d: "m4 12 5 5L20 6", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: sent ? 1 : 0, strokeDashoffset: sent ? 0 : 1, transitionDelay: sent ? "100ms" : "0ms" } })));
}

return SendIcon})(),
'icon-server':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-opacity duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const BLINK = {
    transitionDuration: "calc(var(--move) * 550ms)",
    transitionTimingFunction: "linear(0, 131, 348, 555, 698, 750, 710, 596, 438, 272, 128, 33, 1)",
};
function ServerIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("rect", { x: "2", y: "2", width: "20", height: "8", rx: "2" }),
        React.createElement("rect", { x: "2", y: "14", width: "20", height: "8", rx: "2" }),
        React.createElement("path", { d: "M6 6h.01", strokeWidth: 2, className: MOTION, style: { opacity: "calc(1 - var(--move) * 0.001)", ...BLINK } }),
        React.createElement("path", { d: "M6 18h.01", strokeWidth: 2, className: MOTION, style: {
                opacity: "calc(1 - var(--move) * 0.001)",
                ...BLINK,
                transitionDelay: "calc(var(--move) * 120ms)",
            } })));
}

return ServerIcon})(),
'icon-settings':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[600ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function SettingsIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915", className: MOTION, style: { transformOrigin: "12px 12px", transform: "rotate(calc(var(--move) * 60deg))" } }),
        React.createElement("circle", { cx: "12", cy: "12", r: "3" })));
}

return SettingsIcon})(),
'icon-share':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 78, 209, 333, 419, 450, 426, 358, 263, 163, 77, 20, 1)",
};
const POP = {
    transitionDuration: "calc(var(--move) * 450ms)",
    transitionTimingFunction: "linear(0, -31, -83, -133, -168, -180, -170, -143, -105, -65, -31, -8, 1)",
    transitionDelay: "calc(var(--move) * 100ms)",
};
function ShareIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("circle", { cx: "6", cy: "12", r: "3" }),
        React.createElement("path", { d: "M8.59 10.49 15.41 6.51", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }),
        React.createElement("path", { d: "M8.59 13.51 15.42 17.49", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }),
        React.createElement("circle", { cx: "18", cy: "5", r: "3", className: MOTION, style: { transformOrigin: "18px 5px", transform: "scale(calc(1 + var(--move) * 0.001))", ...POP } }),
        React.createElement("circle", { cx: "18", cy: "19", r: "3", className: MOTION, style: { transformOrigin: "18px 19px", transform: "scale(calc(1 + var(--move) * 0.001))", ...POP } })));
}

return ShareIcon})(),
'icon-shield':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function ShieldIcon({ state = "idle", size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }),
        React.createElement("path", { d: "m9 12 2 2 4-4", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: state === "verified" ? 1 : 0, strokeDashoffset: state === "verified" ? 0 : 1 } }),
        React.createElement("path", { d: "M12 8v4", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: state === "alert" ? 1 : 0, strokeDashoffset: state === "alert" ? 0 : 1 } }),
        React.createElement("path", { d: "M12 16h.01", strokeWidth: 2, className: MOTION, style: { opacity: state === "alert" ? 1 : 0, transitionDelay: state === "alert" ? "120ms" : "0ms" } })));
}

return ShieldIcon})(),
'icon-shuffle':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 78, 209, 333, 419, 450, 426, 358, 263, 163, 77, 20, 1)",
};
function ShuffleIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "m18 2 4 4-4 4" }),
        React.createElement("path", { d: "m18 14 4 4-4 4" }),
        React.createElement("path", { d: "M2 6h1.972a4 4 0 0 1 3.6 2.2" }),
        React.createElement("path", { d: "M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" }),
        React.createElement("path", { d: "M22 6h-5.973a4 4 0 0 0-3.3 1.7l-5.454 8.6a4 4 0 0 1-3.3 1.7H2", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } })));
}

return ShuffleIcon})(),
'icon-sidebar':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function SidebarIcon({ state = "open", size = 24, label, className, ...props }) {
    const open = state === "open";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("rect", { x: "3", y: "3", width: "6", height: "18", rx: "2", fill: "currentColor", stroke: "none", className: MOTION, style: { transformOrigin: "3px 12px", opacity: open ? 0.3 : 0, transform: open ? "scaleX(1)" : "scaleX(0.6)" } }),
        React.createElement("rect", { x: "3", y: "3", width: "18", height: "18", rx: "2" }),
        React.createElement("path", { d: "M9 3v18", className: MOTION, style: { transform: open ? "translateX(0px)" : "translateX(-2px)" } })));
}

return SidebarIcon})(),
'icon-sliders':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[transform,stroke-dashoffset] duration-[400ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const ROWS = [
    { y: 5, knob: 14, left: 7, right: 7, shift: -4 },
    { y: 12, knob: 8, left: 5, right: 9, shift: 3 },
    { y: 19, knob: 16, left: 9, right: 5, shift: -3 },
];
function SlidersIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props }, ROWS.map(({ y, knob, left, right, shift }) => (React.createElement(React.Fragment, { key: y },
        React.createElement("path", { d: `M3 ${y}h18`, pathLength: 18, strokeDasharray: 18, className: MOTION, style: { strokeDashoffset: `calc(${18 - left}px - var(--move) * ${shift}px)` } }),
        React.createElement("path", { d: `M21 ${y}H3`, pathLength: 18, strokeDasharray: 18, className: MOTION, style: { strokeDashoffset: `calc(${18 - right}px + var(--move) * ${shift}px)` } }),
        React.createElement("path", { d: `M${knob} ${y - 2}v4`, className: MOTION, style: { transform: `translateX(calc(var(--move) * ${shift}px))` } }))))));
}

return SlidersIcon})(),
'icon-smile':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function SmileIcon({ state = "happy", size = 24, label, className, ...props }) {
    const mouth = (d, when, flat) => (React.createElement("path", { d: d, className: MOTION, style: {
            transformOrigin: "12px 15.5px",
            opacity: state === when ? 1 : 0,
            transform: state === when ? "scaleY(1)" : flat,
        } }));
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("circle", { cx: "12", cy: "12", r: "10" }),
        React.createElement("path", { d: "M9 10V9" }),
        React.createElement("path", { d: "M15 10V9" }),
        mouth("M16.472 15a6 6 0 0 1-8.943 0", "happy", "scaleY(0.2)"),
        mouth("M8 15.5h8", "neutral", "scaleY(1)"),
        mouth("M9 16a5 5 0 0 1 6 0", "sad", "scaleY(0.2)")));
}

return SmileIcon})(),
'icon-sort':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function SortIcon({ state = "none", size = 24, label, className, ...props }) {
    const arrow = (direction, shift) => ({
        opacity: state === "none" || state === direction ? 1 : 0.3,
        transform: `translateY(${state === direction ? shift : 0}px)`,
    });
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("g", { className: MOTION, style: arrow("ascending", -1) },
            React.createElement("path", { d: "m3 8 4-4 4 4" }),
            React.createElement("path", { d: "M7 4v16" })),
        React.createElement("g", { className: MOTION, style: arrow("descending", 1) },
            React.createElement("path", { d: "m21 16-4 4-4-4" }),
            React.createElement("path", { d: "M17 20V4" }))));
}

return SortIcon})(),
'icon-sparkles':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function SparklesIcon({ state = "idle", size = 24, label, className, ...props }) {
    const thinking = state === "thinking";
    const twinkle = thinking ? "animate-pulse" : undefined;
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z", className: MOTION, style: {
                transformOrigin: "12px 12px",
                transform: thinking ? "rotate(90deg) scale(0.9)" : "rotate(0deg) scale(1)",
                transitionDuration: "500ms",
            } }),
        React.createElement("path", { d: "M20 2v4M22 4h-4", className: twinkle, style: { animationDuration: "1.2s" } }),
        React.createElement("circle", { cx: "4", cy: "20", r: "2", className: twinkle, style: { animationDuration: "1.2s", animationDelay: "600ms" } })));
}

return SparklesIcon})(),
'icon-star':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const STAR = "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z";
function StarIcon({ state = "off", size = 24, label, className, ...props }) {
    const starred = state === "starred";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: STAR, style: { visibility: starred ? "hidden" : "visible", transition: starred ? "visibility 0s linear 350ms" : "none" } }),
        React.createElement("path", { d: STAR, fill: "currentColor", className: MOTION, style: {
                transformOrigin: "12px 12.5px",
                opacity: starred ? 1 : 0,
                transform: starred ? "rotate(0deg) scale(1)" : "rotate(-36deg) scale(0.75)",
                ...(starred && { transitionDuration: "350ms", transitionTimingFunction: "cubic-bezier(0.34, 1.25, 0.64, 1)" }),
            } })));
}

return StarIcon})(),
'icon-status':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const DRAW = "transition-[opacity,stroke-dashoffset,stroke-dasharray] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function StatusIcon({ state = "idle", size = 24, label, className, ...props }) {
    const loading = state === "loading";
    // Into loading the rings trade places at once; out of it, after the spinner has closed.
    const swap = loading ? "none" : "visibility 0s linear 250ms";
    const mark = (d, shown, delay) => (React.createElement("path", { d: d, pathLength: 1, strokeDasharray: 1, className: DRAW, style: { opacity: shown ? 1 : 0, strokeDashoffset: shown ? 0 : 1, transitionDelay: shown ? `${delay}ms` : "0ms" } }));
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("g", { className: cn("animate-spin", loading ? "motion-reduce:animate-pulse" : "motion-reduce:animate-none"), style: {
                transformOrigin: "12px 12px",
                animationPlayState: loading ? "running" : "paused",
                visibility: loading ? "visible" : "hidden",
                transition: swap,
            } },
            React.createElement("circle", { cx: "12", cy: "12", r: "10", pathLength: 1, className: DRAW, style: { strokeDasharray: loading ? "0.7 0.3" : "1 0" } })),
        React.createElement("circle", { cx: "12", cy: "12", r: "10", style: { visibility: loading ? "hidden" : "visible", transition: swap } }),
        mark("m8 12 2.5 2.5L16 9", state === "success", 80),
        mark("m9 9 6 6", state === "error", 80),
        mark("m15 9-6 6", state === "error", 140)));
}

return StatusIcon})(),
'icon-submit':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function SubmitIcon({ state = "send", size = 24, label, className, ...props }) {
    const stop = state === "stop";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M12 19V5", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: stop ? 0 : 1, strokeDashoffset: stop ? 1 : 0 } }),
        React.createElement("path", { d: "m5 12 7-7 7 7", className: MOTION, style: {
                transformOrigin: "12px 12px",
                opacity: stop ? 0 : 1,
                transform: stop ? "translateY(2px) scale(0.8)" : "translateY(0px) scale(1)",
            } }),
        React.createElement("rect", { x: "6", y: "6", width: "12", height: "12", rx: "2.5", fill: "currentColor", stroke: "none", className: MOTION, style: { transformOrigin: "12px 12px", opacity: stop ? 1 : 0, transform: stop ? "scale(1)" : "scale(0.7)" } })));
}

return SubmitIcon})(),
'icon-swap':(()=>{const REST = "translateY(0%) rotate(0deg) scale(1)";
// Where `from` goes when it leaves, and where `to` waits before it arrives.
const AWAY = {
    scale: ["translateY(0%) rotate(0deg) scale(0.75)", "translateY(0%) rotate(0deg) scale(0.75)"],
    rotate: ["translateY(0%) rotate(45deg) scale(0.75)", "translateY(0%) rotate(-45deg) scale(0.75)"],
    slide: ["translateY(-25%) rotate(0deg) scale(1)", "translateY(25%) rotate(0deg) scale(1)"],
};
function IconSwap({ active, from, to, effect = "scale", label, className, ...props }) {
    const layer = (icon, shown, away) => (React.createElement("span", { className: "col-start-1 row-start-1 inline-flex transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none", style: { opacity: shown ? 1 : 0, transform: shown ? REST : away } }, icon));
    return (React.createElement("span", { role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("inline-grid shrink-0 place-items-center", className), ...props },
        layer(from, !active, AWAY[effect][0]),
        layer(to, active, AWAY[effect][1])));
}

return IconSwap})(),
'icon-tag':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const SWING = {
    transitionDuration: "calc(var(--move) * 800ms)",
    transitionTimingFunction: "linear(0, 32, 52, 55, 44, 23, 0, -18, -28, -28, -21, -10, 0, 7, 9, 7, 3, 1, 1)",
};
function TagIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "7.5px 7.5px",
                transform: "rotate(calc(var(--move) * 0.1deg))",
                ...SWING,
            } },
            React.createElement("path", { d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" }),
            React.createElement("circle", { cx: "7.5", cy: "7.5", r: ".5", fill: "currentColor" }))));
}

return TagIcon})(),
'icon-terminal':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const BLINK = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 131, 348, 555, 698, 750, 710, 596, 438, 272, 128, 33, 1)",
};
function TerminalIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "m4 17 6-6-6-6", className: MOTION, style: { transform: "translateX(calc(var(--move) * 1.2px))" } }),
        React.createElement("path", { d: "M12 19h8", className: MOTION, style: { opacity: "calc(1 - var(--move) * 0.001)", ...BLINK } })));
}

return TerminalIcon})(),
'icon-theme':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function ThemeIcon({ state = "light", size = 24, label, className, ...props }) {
    const dark = state === "dark";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M12 2v2M12 20v2m-7.07-17.07 1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41", className: MOTION, style: {
                transformOrigin: "12px 12px",
                opacity: dark ? 0 : 1,
                transform: dark ? "rotate(45deg) scale(0.7)" : "rotate(0deg) scale(1)",
            } }),
        React.createElement("circle", { cx: "12", cy: "12", r: "4", className: MOTION, style: { transformOrigin: "12px 12px", opacity: dark ? 0 : 1, transform: dark ? "scale(1.3)" : "scale(1)" } }),
        React.createElement("path", { d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401", className: MOTION, style: {
                transformOrigin: "12px 12px",
                opacity: dark ? 1 : 0,
                transform: dark ? "rotate(0deg) scale(1)" : "rotate(-40deg) scale(0.7)",
            } })));
}

return ThemeIcon})(),
'icon-thermometer':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function ThermometerIcon({ state = "cold", size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" }),
        React.createElement("path", { d: "M12 18h.01", strokeWidth: 3 }),
        React.createElement("path", { d: "M12 18V5", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: { cold: 0.8, warm: 0.45, hot: 0.05 }[state], transitionDuration: "400ms" } })));
}

return ThermometerIcon})(),
'icon-thumbs-up':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const THUMB = "M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z";
// Back, forward and upright, as multiples of the 0.1deg the thumb turns. It needs no keyframes.
const TIP = "linear(0, -31, -55, -65, -59, -40, -15, 7, 19, 21, 16, 9, 4, 1)";
function ThumbsUpIcon({ state = "off", size = 24, label, className, ...props }) {
    const liked = state === "liked";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "5px 21px",
                transform: liked ? "rotate(0.1deg)" : "rotate(0deg)",
                ...(liked && { transitionDuration: "500ms", transitionTimingFunction: TIP }),
            } },
            React.createElement("path", { d: THUMB }),
            React.createElement("path", { d: "M7 10v12" }),
            React.createElement("path", { d: THUMB, fill: "currentColor", stroke: "none", className: MOTION, style: { opacity: liked ? 1 : 0 } }))));
}

return ThumbsUpIcon})(),
'icon-toggle':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function ToggleIcon({ state = "off", size = 24, label, className, ...props }) {
    const on = state === "on";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("rect", { x: "2", y: "5", width: "20", height: "14", rx: "7" }),
        React.createElement("rect", { x: "2", y: "5", width: "20", height: "14", rx: "7", fill: "currentColor", stroke: "none", className: MOTION, style: { opacity: on ? 0.3 : 0 } }),
        React.createElement("g", { className: MOTION, style: { transform: on ? "translateX(6px)" : "translateX(0px)" } },
            React.createElement("circle", { cx: "9", cy: "12", r: "3" }),
            React.createElement("circle", { cx: "9", cy: "12", r: "3", fill: "currentColor", stroke: "none", className: MOTION, style: { opacity: on ? 1 : 0 } }))));
}

return ToggleIcon})(),
'icon-trash':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function TrashIcon({ state = "closed", size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M10 11v6" }),
        React.createElement("path", { d: "M14 11v6" }),
        React.createElement("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }),
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "3px 6px",
                transform: state === "open" ? "translateY(-1px) rotate(-8deg)" : "translateY(0px) rotate(0deg)",
            } },
            React.createElement("path", { d: "M3 6h18" }),
            React.createElement("path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }))));
}

return TrashIcon})(),
'icon-trending-up':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const REDRAW = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 78, 209, 333, 419, 450, 426, 358, 263, 163, 77, 20, 1)",
};
function TrendingUpIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "m22 7-8.5 8.5-5-5L2 17", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { strokeDashoffset: "calc(var(--move) * 0.001px)", ...REDRAW } }),
        React.createElement("path", { d: "M16 7h6v6" })));
}

return TrendingUpIcon})(),
'icon-trophy':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const SHAKE = {
    transitionDuration: "calc(var(--move) * 700ms)",
    transitionTimingFunction: "linear(0, 19, 30, 32, 25, 13, 0, -11, -16, -16, -12, -6, 0, 4, 5, 4, 2, 0, 1)",
};
function TrophyIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("g", { className: MOTION, style: { transform: "translateY(calc(var(--move) * -1px))" } },
            React.createElement("g", { className: MOTION, style: {
                    transformOrigin: "12px 22px",
                    transform: "rotate(calc(var(--move) * 0.1deg))",
                    ...SHAKE,
                } },
                React.createElement("path", { d: "M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2" }),
                React.createElement("path", { d: "M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2" }),
                React.createElement("path", { d: "M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3" }),
                React.createElement("path", { d: "M4 22h16" }),
                React.createElement("path", { d: "M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z" }),
                React.createElement("path", { d: "M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3" })))));
}

return TrophyIcon})(),
'icon-truck':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const BOUNCE = {
    transitionDuration: "calc(var(--move) * 450ms)",
    transitionTimingFunction: "linear(0, 87, 232, 370, 465, 500, 473, 397, 292, 181, 86, 22, 1)",
};
function TruckIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("g", { className: MOTION, style: { transform: "translateX(calc(var(--move) * 1.2px))" } },
            React.createElement("g", { className: MOTION, style: { transform: "translateY(calc(var(--move) * -0.001px))", ...BOUNCE } },
                React.createElement("path", { d: "M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" }),
                React.createElement("path", { d: "M15 18H9" }),
                React.createElement("path", { d: "M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" })),
            React.createElement("circle", { cx: "17", cy: "18", r: "2" }),
            React.createElement("circle", { cx: "7", cy: "18", r: "2" }))));
}

return TruckIcon})(),
'icon-undo':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const SWING = {
    transitionDuration: "calc(var(--move) * 550ms)",
    transitionTimingFunction: "linear(0, -24, -65, -104, -130, -140, -132, -111, -82, -51, -24, -6, 1)",
};
function UndoIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "14px 14.5px",
                transform: "rotate(calc(var(--move) * 0.1deg))",
                ...SWING,
            } },
            React.createElement("path", { d: "M9 14 4 9l5-5" }),
            React.createElement("path", { d: "M4 9h10.5a5.5 5.5 0 0 1 0 11H11" }))));
}

return UndoIcon})(),
'icon-upload':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function UploadIcon({ state = "idle", size = 24, label, className, ...props }) {
    const loading = state === "loading";
    const done = state === "done";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("g", { className: MOTION, style: { opacity: state === "idle" ? 1 : 0, transform: state === "idle" ? "translateY(0px)" : "translateY(-3px)" } },
            React.createElement("path", { d: "M12 3v12" }),
            React.createElement("path", { d: "m17 8-5-5-5 5" })),
        React.createElement("path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", className: MOTION, style: { opacity: loading ? 0 : 1 } }),
        React.createElement("g", { className: MOTION, style: { opacity: loading ? 1 : 0 } },
            React.createElement("path", { d: "M21 12a9 9 0 1 1-6.219-8.56", className: "animate-spin motion-reduce:animate-pulse", style: { transformOrigin: "12px 12px", animationPlayState: loading ? "running" : "paused" } })),
        React.createElement("path", { d: "m7 10 4 4 7-8", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: done ? 1 : 0, strokeDashoffset: done ? 0 : 1, transitionDelay: done ? "80ms" : "0ms" } })));
}

return UploadIcon})(),
'icon-user':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function UserIcon({ state = "add", size = 24, label, className, ...props }) {
    const added = state === "added";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M2 21a8 8 0 0 1 13.292-6" }),
        React.createElement("circle", { cx: "10", cy: "8", r: "5" }),
        React.createElement("path", { d: "M19 16v6M22 19h-6", className: MOTION, style: {
                transformOrigin: "19px 19px",
                opacity: added ? 0 : 1,
                transform: added ? "rotate(45deg) scale(0.6)" : "rotate(0deg) scale(1)",
            } }),
        React.createElement("path", { d: "m16 19 2 2 4-4", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: added ? 1 : 0, strokeDashoffset: added ? 0 : 1, transitionDelay: added ? "60ms" : "0ms" } })));
}

return UserIcon})(),
'icon-users':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const STEP_OUT = {
    transitionDuration: "calc(var(--move) * 550ms)",
    transitionTimingFunction: "linear(0, 104, 278, 444, 558, 600, 568, 477, 351, 217, 103, 26, 1)",
};
function UsersIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }),
        React.createElement("circle", { cx: "9", cy: "7", r: "4" }),
        React.createElement("g", { className: MOTION, style: {
                opacity: "calc(1 - var(--move) * 0.001)",
                transform: "translateX(calc(var(--move) * -0.0035px))",
                ...STEP_OUT,
            } },
            React.createElement("path", { d: "M16 3.128a4 4 0 0 1 0 7.744" }),
            React.createElement("path", { d: "M22 21v-2a4 4 0 0 0-3-3.87" }))));
}

return UsersIcon})(),
'icon-video':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function VideoIcon({ state = "on", size = 24, label, className, ...props }) {
    const off = state === "off";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("g", { style: { visibility: off ? "visible" : "hidden", transition: off ? "none" : "visibility 0s linear 250ms" } },
            React.createElement("path", { d: "M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196" }),
            React.createElement("path", { d: "M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2" })),
        React.createElement("g", { className: MOTION, style: { opacity: off ? 0 : 1 } },
            React.createElement("path", { d: "m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" }),
            React.createElement("rect", { x: "2", y: "6", width: "14", height: "12", rx: "2" })),
        React.createElement("path", { d: "m2 2 20 20", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: off ? 1 : 0, strokeDashoffset: off ? 0 : 1 } })));
}

return VideoIcon})(),
'icon-volume':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function VolumeIcon({ state = "high", size = 24, label, className, ...props }) {
    const muted = state === "muted";
    // The waves fall back into the speaker.
    const wave = (d, shown) => (React.createElement("path", { d: d, className: MOTION, style: { transformOrigin: "11px 12px", opacity: shown ? 1 : 0, transform: shown ? "scale(1)" : "scale(0.8)" } }));
    const cross = (d, delay) => (React.createElement("path", { d: d, pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: muted ? 1 : 0, strokeDashoffset: muted ? 0 : 1, transitionDelay: muted ? `${delay}ms` : "0ms" } }));
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" }),
        wave("M16 9a5 5 0 0 1 0 6", state !== "muted"),
        wave("M19.364 18.364a9 9 0 0 0 0-12.728", state === "high"),
        cross("m16.5 9.5 5 5", 60),
        cross("m21.5 9.5-5 5", 110)));
}

return VolumeIcon})(),
'icon-webhook':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const TURN = {
    transitionDuration: "calc(var(--move) * 650ms)",
    transitionTimingFunction: "linear(0, 35, 93, 148, 186, 200, 189, 159, 117, 72, 34, 9, 1)",
};
function WebhookIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("g", { className: MOTION, style: {
                transformOrigin: "12px 13.3px",
                transform: "rotate(calc(var(--move) * 0.1deg))",
                ...TURN,
            } },
            React.createElement("path", { d: "M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2" }),
            React.createElement("path", { d: "m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06" }),
            React.createElement("path", { d: "m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8" }))));
}

return WebhookIcon})(),
'icon-wifi':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,stroke-dashoffset] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function WifiIcon({ state = "strong", size = 24, label, className, ...props }) {
    const off = state === "off";
    const bars = { strong: 1, weak: 0.25, off: 0 }[state];
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: "M12 20h.01", strokeWidth: 2 }),
        React.createElement("path", { d: "M8.5 16.429a5 5 0 0 1 7 0" }),
        React.createElement("g", { style: { visibility: off ? "visible" : "hidden", transition: off ? "none" : "visibility 0s linear 250ms" } },
            React.createElement("path", { d: "M5 12.859a10 10 0 0 1 5.17-2.69" }),
            React.createElement("path", { d: "M19 12.859a10 10 0 0 0-2.007-1.523" }),
            React.createElement("path", { d: "M2 8.82a15 15 0 0 1 4.177-2.643" }),
            React.createElement("path", { d: "M22 8.82a15 15 0 0 0-11.288-3.764" })),
        React.createElement("path", { d: "M5 12.859a10 10 0 0 1 14 0", className: MOTION, style: { opacity: bars } }),
        React.createElement("path", { d: "M2 8.82a15 15 0 0 1 20 0", className: MOTION, style: { opacity: bars } }),
        React.createElement("path", { d: "m2 2 20 20", pathLength: 1, strokeDasharray: 1, className: MOTION, style: { opacity: off ? 1 : 0, strokeDashoffset: off ? 0 : 1 } })));
}

return WifiIcon})(),
'icon-wrench':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
// Every moving part below multiplies by --move: 0 at rest, 1 while the icon is active.
const FOLLOW = "[--move:0] group-hover:[--move:1] group-focus-visible:[--move:1]";
const MOTION = "transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
// One-shot motion without keyframes: the value only changes by a thousandth, and the easing multiplies that on the way.
// The time is also tied to --move, so nothing plays when the pointer leaves.
const TIGHTEN = {
    transitionDuration: "calc(var(--move) * 850ms)",
    transitionTimingFunction: "linear(0, 30, 85, 115, 115, 70, 25, 5, 30, 85, 115, 115, 70, 20, 1)",
};
function WrenchIcon({ active = false, size = 24, label, className, ...props }) {
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-active": active, className: cn("overflow-visible", active ? "[--move:1]" : FOLLOW, className), ...props },
        React.createElement("path", { d: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z", className: MOTION, style: {
                transformOrigin: "17px 7px",
                transform: "rotate(calc(var(--move) * 0.1deg))",
                ...TIGHTEN,
            } })));
}

return WrenchIcon})(),
'icon-zap':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
const BOLT = "M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z";
function ZapIcon({ state = "off", size = 24, label, className, ...props }) {
    const on = state === "on";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("path", { d: BOLT, style: { visibility: on ? "hidden" : "visible", transition: on ? "visibility 0s linear 350ms" : "none" } }),
        React.createElement("path", { d: BOLT, fill: "currentColor", className: MOTION, style: {
                transformOrigin: "12px 12px",
                opacity: on ? 1 : 0,
                transform: on ? "scale(1)" : "scale(0.75)",
                ...(on && { transitionDuration: "350ms", transitionTimingFunction: "cubic-bezier(0.34, 1.25, 0.64, 1)" }),
            } })));
}

return ZapIcon})(),
'icon-zoom':(()=>{// Shapes from Lucide (ISC and MIT): https://lucide.dev/license
const MOTION = "transition-[opacity,transform] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";
function ZoomIcon({ state = "in", size = 24, label, className, ...props }) {
    const out = state === "out";
    return (React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-state": state, className: cn("overflow-visible", className), ...props },
        React.createElement("circle", { cx: "11", cy: "11", r: "8" }),
        React.createElement("path", { d: "m21 21-4.35-4.35" }),
        React.createElement("path", { d: "M8 11h6" }),
        React.createElement("path", { d: "M11 8v6", className: MOTION, style: { transformOrigin: "11px 11px", opacity: out ? 0 : 1, transform: out ? "rotate(90deg)" : "rotate(0deg)" } })));
}

return ZoomIcon})(),
}