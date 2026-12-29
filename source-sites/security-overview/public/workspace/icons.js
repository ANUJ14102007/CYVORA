const paths={
 linkedin:'M3 9h4v12H3zM5 3a1.85 1.85 0 1 0 .01 3.7A1.85 1.85 0 0 0 5 3ZM11 9h3.5v1.6C17 7 21 8.6 21 13v8h-3.6v-7c0-2.4-2.9-2.4-2.9 0v7H11Z',
 arrow:'M5 19 19 5M6 5h13v13',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM16 16l6 6',
 star:'M12 2l3.1 6.5 7.1.9-5.2 5 1.3 7.1-6.3-3.4-6.3 3.4L7 14.4l-5.2-5 7.1-.9Z',
 sliders:'M3 6h7m5 0h6M3 17h11m5 0h2M15 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM19 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
 pulse:'M1 12h6l3-10 4 20 3-10h6',
 book:'M12 6C8 3 5 3 2 4v15c3-1 6-1 10 2 4-3 7-3 10-2V4c-3-1-6-1-10 2v15',

 shield:'M12 2 3.5 5v6q0 7 8.5 11 8.5-4 8.5-11V5ZM8 12l2.7 2.7 5.7-6',
 code:'m7 6-6 6 6 6m10-12 6 6-6 6M14.5 3l-5 18',
 terminal:'M4 3h16q2 0 2 2v14q0 2-2 2H4q-2 0-2-2V5q0-2 2-2ZM6.5 8l3.5 3.5L6.5 15M13 15h4.5',
 cap:'M1 9l11-5 11 5-11 5ZM5 11v6q7 5 14 0v-6m4-2v8',
 mute:'M3 9h4l5-5v16l-5-5H3ZM17 10l5 5m-5 0 5-5',
 audio:'M2 9h4l5-5v16l-5-5H2Zm14-1q4 4 0 8m3-11q7 7 0 14',
 menu:'M3 5h18M3 12h18M3 19h18',x:'M5 5l14 14M19 5 5 19',
 lock:'M6 10V8a6 6 0 1 1 12 0v2M6 10h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Zm6 5v3',
 fingerprint:'M4 5.7A11 11 0 0 1 19 5M2.3 14C1.3 1 21 1 21.8 12M5.3 18.5C7 15 4.1 11 9 8.4c4.2-2.5 10 1.1 9.6 6M8 21c3.1-5-.7-10.4 4-10.4 5 .2 1.2 6 5.5 10M12 14c0 4-.2 6-1 8M18.8 17.5l1.1 1.3M14 21l.5 1',
 network:'M10 2h4v4h-4zm-8 16h5v4H2zm15 0h5v4h-5zM12 6v6M4.5 18v-6h15v6M12 12v6m-2 0h4v4h-4z',
 orbit:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 6C-6 16 3 25 17 14S22-2 11 5',
 drag:'M8 11V5.6a1.6 1.6 0 0 1 3.2 0V11 3.8a1.6 1.6 0 0 1 3.2 0V11 6a1.6 1.6 0 0 1 3.2 0v6-3a1.7 1.7 0 0 1 3.4 0v6q0 3-3 7H9l-6-8a1.8 1.8 0 0 1 2.5-2.5L8 14Z',
 mail:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM2 7l10 7L22 7',
 github:'M8 22v-3q0-1.5.9-2.1C5.7 16.6 2 15 2 10.5a5.2 5.2 0 0 1 1.55-4C3.18 5.2 3 4.1 3.9 2c2 0 3.5 1 4.5 1.6a14 14 0 0 1 7 0C16.6 2.8 18.2 2 20 2c1 2.1.7 3.4.4 4.5A5.2 5.2 0 0 1 22 10.5c0 4.5-3.7 6.1-7 6.4.8.8 1 1.7 1 3.1v2M8 20c-4 1-4-1-5.4-2',
 chat:'M4 3h16q2 0 2 2v11q0 2-2 2H8l-6 4V5q0-2 2-2ZM7 9h10m-10 4h6',
 copy:'M9 8h11q1 0 1 1v11q0 1-1 1H9q-1 0-1-1V9q0-1 1-1Zm7-4V3H3v13h1',
 refresh:'M20 6v5h-5M4 18v-5h5M4 8a9 9 0 0 1 16 2M4 14a9 9 0 0 0 16 2',
 ball:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 7l5 4-2 5H9l-2-5ZM12 7V2M17 11l5-2M7 11 2 9M9 16l-3 4m9-4 3 4',
 branch:'M6 2v12m3 4a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM18 9q0 8-9 9',
 cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
 layers:'m12 2 10 5-10 5L2 7ZM2 12l10 5 10-5M2 17l10 5 10-5',
 rocket:'M8 11q4-9 14-9 0 10-9 14ZM9 9H5l-3 5 6-1m7 2v4l-5 3 1-6M7 16q-4 1-4 5 4 0 5-4M17 7l-1 1',
 check:'m4 13 5 5L20 6'
};
function svg(key){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'}
export const icon=key=>'<i data-icon="'+key+'">'+svg(key)+'</i>';
export function paintIcons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon))}
