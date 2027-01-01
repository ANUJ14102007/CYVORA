// VengeanceUI icons; Lucide shapes under ISC/MIT. See /ui-kit/LICENSE.txt.
import * as React from 'react'; const cn=(...args)=>args.filter(Boolean).join(' ');
export default {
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

return ClockIcon})()
}
