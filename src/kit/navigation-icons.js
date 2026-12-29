// VengeanceUI icon adaptations. Shapes from Lucide (ISC/MIT). See /ui-kit/LICENSE.txt.
import * as React from 'react';
const cn=(...args)=>args.filter(Boolean).join(' ');
export default {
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
};
